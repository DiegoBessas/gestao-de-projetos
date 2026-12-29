// Critérios de aceite da F3 (R07, R08, R09). "Hoje" = 26/11/2026 (Brasília).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { A, ambiente, criarDisciplina } from './suporte.ts';

async function comDisciplina(t: Parameters<typeof ambiente>[0], dados: Record<string, unknown> = {}) {
  const amb = await ambiente(t);
  const eu = await amb.entrar();
  const d = await criarDisciplina(eu, { nome: 'Cálculo', cargaHoraria: 40, ...dados });
  const falta = (data: string) => eu.como('POST', `/disciplinas/${d.id}/faltas`, { data });
  const dia = (i: number) => `2026-11-${String(i).padStart(2, '0')}`;
  const frequencia = async () => (await eu.como('GET', `/disciplinas/${d.id}/frequencia`)).corpo;
  return { amb, eu, d, falta, dia, frequencia };
}

test('CA-07a: hoje é 26/11/2026; registrar falta em 27/11/2026 -> rejeitada (e hoje vale)', async (t) => {
  const { eu, d, falta } = await comDisciplina(t);
  const r = await falta('2026-11-27');
  assert.equal(r.status, 400);
  assert.match(r.corpo.erro, /futura/);
  assert.equal((await falta('2027-01-01')).status, 400);
  assert.equal((await falta('2026-11-26')).status, 201, 'a data de hoje é aceita');
  assert.equal((await eu.como('GET', `/disciplinas/${d.id}/faltas`)).corpo.length, 1, 'só a de hoje foi salva');
});

test('CA-07a (bordas): data inexistente, formato errado e vazio -> 400', async (t) => {
  const { falta } = await comDisciplina(t);
  for (const ruim of ['2026-02-31', '26/11/2026', '', 'ontem', null]) {
    assert.equal((await falta(ruim as string)).status, 400, `deveria rejeitar ${JSON.stringify(ruim)}`);
  }
});

test('CA-07b: falta já registrada em 20/11; registrar outra em 20/11 -> rejeitada como duplicada', async (t) => {
  const { eu, d, falta } = await comDisciplina(t);
  assert.equal((await falta('2026-11-20')).status, 201);
  const r = await falta('2026-11-20');
  assert.ok(r.status === 409 || r.status === 400, `status ${r.status}`);
  assert.match(r.corpo.erro, /já registrada/);
  assert.equal((await eu.como('GET', `/disciplinas/${d.id}/faltas`)).corpo.length, 1);
});

test('CA-07b (escopo): a mesma data em outra disciplina do mesmo estudante é permitida', async (t) => {
  const { eu, falta } = await comDisciplina(t);
  const outra = await criarDisciplina(eu, { nome: 'Física' });
  assert.equal((await falta('2026-11-20')).status, 201);
  assert.equal((await eu.como('POST', `/disciplinas/${outra.id}/faltas`, { data: '2026-11-20' })).status, 201);
});

test('CA-08a: carga 40 h, 1 h por falta; 10 faltas -> 25% e "limite atingido"', async (t) => {
  const { falta, dia, frequencia } = await comDisciplina(t);
  for (let i = 1; i <= 10; i++) await falta(dia(i));
  const f = await frequencia();
  assert.equal(f.faltas, 10);
  assert.equal(f.percentual, 25);
  assert.equal(f.limiteFaltas, 10);
  assert.equal(f.restantes, 0);
  assert.equal(f.limiteAtingido, true);
});

test('R08: faltas usadas, limite e restantes mudam a cada falta; 2 h por falta e outro limite são respeitados', async (t) => {
  const { falta, dia, frequencia } = await comDisciplina(t);
  await falta(dia(1));
  await falta(dia(2));
  assert.deepEqual(
    { ...(await frequencia()) },
    { faltas: 2, percentual: 5, limiteFaltas: 10, restantes: 8, limiteAtingido: false, alerta: false },
  );
  const { falta: falta2, frequencia: freq2 } = await comDisciplina(t, { cargaHoraria: 60, horasPorFalta: 2, limitePct: 20 });
  await falta2(dia(1));
  const f = await freq2();
  assert.equal(f.limiteFaltas, 6, '20% de 60 h = 12 h = 6 faltas de 2 h');
  assert.equal(f.percentual, 3.3);
  assert.equal(f.restantes, 5);
});

test('R08: carga horária zero ou negativa não é aceita no cadastro', async (t) => {
  const amb = await ambiente(t);
  const eu = await amb.entrar();
  for (const carga of [0, -40, 'abc', null]) {
    assert.equal((await eu.como('POST', '/disciplinas', { nome: 'X', cargaHoraria: carga })).status, 400, `carga ${JSON.stringify(carga)}`);
  }
});

test('CA-09a: carga 40 h (limite 10); a 8ª falta -> 1 alerta + 1 e-mail; a 9ª gera novo alerta', async (t) => {
  const { amb, eu, falta, dia } = await comDisciplina(t);
  for (let i = 1; i <= 7; i++) await falta(dia(i));
  assert.equal(amb.emails.length, 0, 'até a 7ª falta (70% do limite) não há e-mail');
  assert.deepEqual((await eu.como('GET', '/alertas')).corpo, []);

  await falta(dia(8));
  assert.equal(amb.emails.length, 1);
  assert.equal(amb.emails[0].para, A.email);
  assert.match(amb.emails[0].assunto + amb.emails[0].corpo, /Cálculo/);
  const alertas = (await eu.como('GET', '/alertas')).corpo;
  assert.equal(alertas.length, 1);
  assert.equal(alertas[0].disciplina, 'Cálculo');
  assert.equal(alertas[0].restantes, 2);

  await falta(dia(9)); // nova falta reemite
  assert.equal(amb.emails.length, 2);
  assert.equal((await eu.como('GET', '/alertas')).corpo.length, 1, 'o painel mostra um alerta por disciplina');
  const { rows } = await amb.ctx.db.query('SELECT count(*)::int AS n FROM alerta_falta');
  assert.equal(rows[0].n, 2);
});

test('CA-09a (R09): abaixo de 80% do limite o alerta some do painel', async (t) => {
  const { eu, d, falta, dia } = await comDisciplina(t);
  for (let i = 1; i <= 8; i++) await falta(dia(i));
  assert.equal((await eu.como('GET', '/alertas')).corpo.length, 1);
  const lista = (await eu.como('GET', `/disciplinas/${d.id}/faltas`)).corpo as { id: number }[];
  assert.equal((await eu.como('DELETE', `/faltas/${lista[0].id}`)).status, 204);
  assert.deepEqual((await eu.como('GET', '/alertas')).corpo, [], 'com 7 faltas o alerta desaparece');
});

test('CA-09a (falha de e-mail): se o e-mail falhar, a falta e o alerta do painel continuam salvos', async (t) => {
  const { amb, eu, d, falta, dia } = await comDisciplina(t);
  amb.emailForaDoAr.ativo = true;
  for (let i = 1; i <= 8; i++) assert.equal((await falta(dia(i))).status, 201);
  assert.equal((await eu.como('GET', `/disciplinas/${d.id}/faltas`)).corpo.length, 8);
  assert.equal((await eu.como('GET', '/alertas')).corpo.length, 1);
});
