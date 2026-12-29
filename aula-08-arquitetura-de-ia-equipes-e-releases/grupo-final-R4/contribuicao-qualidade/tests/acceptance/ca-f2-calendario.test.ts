// Critérios de aceite da F2 (R04, R05, R06). "Hoje" = 26/11/2026 12:00 (Brasília).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { A, HORA, MIN, ambiente, criarDisciplina, type Ambiente, type Sessao } from './suporte.ts';
import { rodarLembretes } from '../../src/api/lembretes.ts'; // o job de 15 min não tem rota HTTP: o aceite o aciona direto

async function comDisciplina(t: Parameters<typeof ambiente>[0]) {
  const amb = await ambiente(t);
  const eu = await amb.entrar();
  const d = await criarDisciplina(eu);
  const evento = (dataHora: string, extra: Record<string, unknown> = {}) =>
    eu.como('POST', '/eventos', { disciplinaId: d.id, titulo: 'P1', tipo: 'prova', dataHora, ...extra });
  return { amb, eu, d, evento };
}

const rodarJob = async (amb: Ambiente, vezes: number) => {
  for (let i = 0; i < vezes; i++) {
    await rodarLembretes(amb.ctx);
    amb.avancar(15 * MIN);
  }
};
const lembretes = (amb: Ambiente, eventoId: number) =>
  amb.ctx.db.query('SELECT janela, status, tentativas FROM lembrete_envio WHERE evento_id = $1 ORDER BY janela', [eventoId]).then((r) => r.rows);

test('CA-04a: disciplina cadastrada; criar evento em 31/02 -> rejeitado', async (t) => {
  const { eu, d, evento } = await comDisciplina(t);
  const r = await evento('2026-02-31T10:00');
  assert.equal(r.status, 400);
  assert.equal(r.corpo.erro, 'data inválida');
  assert.deepEqual((await eu.como('GET', '/eventos?semana=2026-02-27')).corpo.eventos, [], 'nada foi salvo');
  // outras datas impossíveis ou ausentes
  for (const ruim of ['', '2026-13-01T10:00', '2026-12-03T25:00', '2026-12-03T10:75', '03/12/2026 10:00', null]) {
    assert.equal((await evento(ruim as string)).status, 400, `deveria rejeitar ${JSON.stringify(ruim)}`);
  }
  // 29/02 só existe em ano bissexto
  assert.equal((await evento('2027-02-29T10:00')).status, 400);
  assert.equal((await evento('2028-02-29T10:00')).status, 201);
  void d;
});

test('R04: data passada só com confirmação e, nesse caso, sem lembrete', async (t) => {
  const { amb, evento } = await comDisciplina(t);
  assert.equal((await evento('2026-11-20T10:00')).status, 400, 'sem confirmar, recusa');
  const r = await evento('2026-11-26T11:59', { confirmarPassado: true });
  assert.equal(r.status, 201);
  assert.equal(r.corpo.semLembrete, true);
  await rodarJob(amb, 4);
  assert.equal(amb.emails.length, 0);
});

test('CA-05a: evento em 03/12/2026 -> aparece na semana 30/11–06/12, ordenado por data; passados em área separada', async (t) => {
  const { eu, evento } = await comDisciplina(t);
  await evento('2026-12-04T08:00', { titulo: 'Entrega C' });
  await evento('2026-12-03T19:00', { titulo: 'Prova B' });
  await evento('2026-12-03T10:00', { titulo: 'Prova A' });
  await evento('2026-12-08T10:00', { titulo: 'Outra semana' });
  await evento('2026-11-20T10:00', { titulo: 'Já passou', confirmarPassado: true });

  const r = (await eu.como('GET', '/eventos?semana=2026-12-03')).corpo;
  assert.equal(r.inicio, '2026-11-30');
  assert.equal(r.fim, '2026-12-06');
  assert.deepEqual(r.eventos.map((e: any) => e.titulo), ['Prova A', 'Prova B', 'Entrega C']);
  assert.deepEqual(r.passados.map((e: any) => e.titulo), ['Já passou']);
  // a segunda-feira 00:00 e o domingo 23:59 pertencem à semana; a segunda seguinte, não
  await evento('2026-11-30T00:00', { titulo: 'Segunda cedo' });
  await evento('2026-12-06T23:59', { titulo: 'Domingo tarde' });
  await evento('2026-12-07T00:00', { titulo: 'Segunda seguinte' });
  const r2 = (await eu.como('GET', '/eventos?semana=2026-12-03')).corpo.eventos.map((e: any) => e.titulo);
  assert.ok(r2.includes('Segunda cedo') && r2.includes('Domingo tarde') && !r2.includes('Segunda seguinte'), r2.join(', '));
});

test('R05: passada a data, o evento sai da semana e vai para a área de passados', async (t) => {
  const { amb, eu, evento } = await comDisciplina(t);
  await evento('2026-11-27T10:00', { titulo: 'Amanhã' });
  const antes = (await eu.como('GET', '/eventos')).corpo;
  assert.deepEqual(antes.eventos.map((e: any) => e.titulo), ['Amanhã']);
  amb.avancar(24 * HORA);
  const depois = (await (await amb.entrar()).como('GET', '/eventos')).corpo; // 24 h depois: sessão antiga já expirou (R00)
  assert.deepEqual(depois.eventos, []);
  assert.deepEqual(depois.passados.map((e: any) => e.titulo), ['Amanhã']);
});

test('CA-06a: evento daqui a 48 h; o job roda 2 vezes no período -> sai 1 e-mail (e só 1 de 24 h depois)', async (t) => {
  const { amb, evento } = await comDisciplina(t);
  await evento('2026-11-28T12:00'); // exatamente 48 h
  await rodarJob(amb, 2);
  assert.equal(amb.emails.length, 1);
  assert.match(amb.emails[0].assunto, /48 h/);
  assert.equal(amb.emails[0].para, A.email);
  amb.avancar(24 * HORA);
  await rodarJob(amb, 3);
  assert.equal(amb.emails.length, 2);
  assert.match(amb.emails[1].assunto, /24 h/);
});

test('CA-06a (conteúdo): o e-mail traz título e data do evento e não vaza notas nem dados de outro estudante', async (t) => {
  const { amb, eu, d, evento } = await comDisciplina(t);
  await eu.como('POST', `/disciplinas/${d.id}/avaliacoes`, { avaliacoes: [{ nome: 'P1', peso: 100 }] });
  const b = await amb.entrar(1);
  await criarDisciplina(b, { nome: 'Disciplina Reservada de B' });
  await evento('2026-11-28T12:00', { titulo: 'Prova de Cálculo' });
  await rodarJob(amb, 1);
  const { assunto, corpo, para } = amb.emails[0];
  assert.equal(para, A.email);
  assert.match(assunto + corpo, /Prova de Cálculo/);
  assert.match(corpo, /28\/11\/2026|2026-11-28/);
  assert.doesNotMatch(assunto + corpo, /Reservada|senha|nota/i);
});

test('CA-06b: serviço de e-mail fora do ar; o envio de 24 h falha -> falha registrada e 1 reenvio; nada além', async (t) => {
  const { amb, evento } = await comDisciplina(t);
  const e = (await evento('2026-11-27T10:00')).corpo; // faltam 22 h: só a janela de 24 h
  amb.emailForaDoAr.ativo = true;
  await rodarJob(amb, 6); // 1,5 h de job rodando
  assert.equal(amb.emailForaDoAr.tentativas, 2, '1 envio + 1 reenvio, nenhuma tentativa a mais');
  assert.equal(amb.emails.length, 0);
  assert.deepEqual(await lembretes(amb, e.id), [{ janela: 24, status: 'analise', tentativas: 2 }]);
});

test('CA-06b (recuperação): se o e-mail volta no reenvio, o lembrete sai uma única vez', async (t) => {
  const { amb, evento } = await comDisciplina(t);
  const e = (await evento('2026-11-27T10:00')).corpo;
  amb.emailForaDoAr.ativo = true;
  await rodarJob(amb, 1);
  amb.emailForaDoAr.ativo = false;
  await rodarJob(amb, 4);
  assert.equal(amb.emails.length, 1);
  assert.deepEqual(await lembretes(amb, e.id), [{ janela: 24, status: 'enviado', tentativas: 2 }]);
});

test('CA-06c: evento com lembrete pendente é excluído -> lembrete cancelado', async (t) => {
  const { amb, eu, evento } = await comDisciplina(t);
  const e = (await evento('2026-11-28T06:00')).corpo; // faltam 42 h
  await rodarJob(amb, 1);
  assert.equal(amb.emails.length, 1, 'saiu o de 48 h; o de 24 h ainda está pendente');
  assert.equal((await eu.como('DELETE', `/eventos/${e.id}`)).status, 204);
  amb.avancar(20 * HORA); // agora faltariam ~22 h
  await rodarJob(amb, 4);
  assert.equal(amb.emails.length, 1, 'nenhum e-mail novo depois da exclusão');
  assert.deepEqual(await lembretes(amb, e.id), []);
});

test('R06: editar a data recalcula os lembretes; mudar só o título não reenvia', async (t) => {
  const { amb, eu, d, evento } = await comDisciplina(t);
  const e = (await evento('2026-11-28T10:00')).corpo;
  await rodarJob(amb, 1);
  assert.equal(amb.emails.length, 1);
  const base = { disciplinaId: d.id, tipo: 'prova' };
  await eu.como('PUT', `/eventos/${e.id}`, { ...base, titulo: 'P1 (renomeada)', dataHora: '2026-11-28T10:00' });
  await rodarJob(amb, 1);
  assert.equal(amb.emails.length, 1, 'só o título mudou: não há novo lembrete');
  await eu.como('PUT', `/eventos/${e.id}`, { ...base, titulo: 'P1 (renomeada)', dataHora: '2026-11-28T11:00' });
  await rodarJob(amb, 1);
  assert.equal(amb.emails.length, 2, 'a data mudou (e está a menos de 48 h): novo lembrete para a nova data');
});

// "Excluir pede confirmação" (R04) é regra da interface; está coberta em acessibilidade.test.ts (fluxo com confirm()).
void ({} as Sessao);
