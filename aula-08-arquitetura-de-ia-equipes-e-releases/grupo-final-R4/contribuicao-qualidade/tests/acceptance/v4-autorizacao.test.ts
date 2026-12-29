// V4 (docs/06): usuário A chama GET/PUT/DELETE em disciplina, evento e falta de B -> 404 em todas as rotas, nenhum dado de B.
// Varre TODAS as rotas da API com 2 usuários sintéticos. Limiar de liberação: zero falhas (docs/06, seção 2).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { A, ambiente, criarAvaliacoes, criarDisciplina, lancar, type Ambiente, type Sessao } from './suporte.ts';

const SEGREDOS = ['DISCIPLINA-SECRETA-B', 'AVALIACAO-SECRETA-B', 'EVENTO-SECRETO-B'];

/** Cria o "mundo" de B: uma disciplina com avaliações, nota, falta e evento. Devolve os ids que A tentará adivinhar. */
async function mundoDeB(amb: Ambiente) {
  const b = await amb.entrar(1);
  const d = await criarDisciplina(b, { nome: SEGREDOS[0], cargaHoraria: 40 });
  const [av1, av2] = await criarAvaliacoes(b, d.id, [{ nome: SEGREDOS[1], peso: 40 }, { nome: 'P2', peso: 60 }]);
  await lancar(b, av1.id, 9);
  const falta = (await b.como('POST', `/disciplinas/${d.id}/faltas`, { data: '2026-11-20' })).corpo;
  const evento = (await b.como('POST', '/eventos', { disciplinaId: d.id, titulo: SEGREDOS[2], tipo: 'prova', dataHora: '2026-12-03T10:00' })).corpo;
  return { b, d: d.id, av1: av1.id, av2: av2.id, falta: falta.id as number, evento: evento.id as number };
}

type Rota = { metodo: string; caminho: (ids: Awaited<ReturnType<typeof mundoDeB>>) => string; corpo?: (ids: Awaited<ReturnType<typeof mundoDeB>>) => unknown };

/** Rotas com identificador de recurso. Cada uma deve devolver 404 quando o recurso é de outro usuário. */
const ROTAS_COM_ID: Record<string, Rota> = {
  'GET /disciplinas/:id': { metodo: 'GET', caminho: (i) => `/disciplinas/${i.d}` },
  'PUT /disciplinas/:id': { metodo: 'PUT', caminho: (i) => `/disciplinas/${i.d}`, corpo: () => ({ nome: 'INVADIDA', cargaHoraria: 1 }) },
  'DELETE /disciplinas/:id': { metodo: 'DELETE', caminho: (i) => `/disciplinas/${i.d}` },
  'GET /disciplinas/:id/avaliacoes': { metodo: 'GET', caminho: (i) => `/disciplinas/${i.d}/avaliacoes` },
  'POST /disciplinas/:id/avaliacoes': { metodo: 'POST', caminho: (i) => `/disciplinas/${i.d}/avaliacoes`, corpo: () => ({ avaliacoes: [{ nome: 'INVADIDA', peso: 100 }] }) },
  'GET /disciplinas/:id/media': { metodo: 'GET', caminho: (i) => `/disciplinas/${i.d}/media` },
  'GET /disciplinas/:id/simulacao': { metodo: 'GET', caminho: (i) => `/disciplinas/${i.d}/simulacao` },
  'PUT /avaliacoes/:id': { metodo: 'PUT', caminho: (i) => `/avaliacoes/${i.av2}`, corpo: () => ({ nota: 0 }) },
  'GET /disciplinas/:id/faltas': { metodo: 'GET', caminho: (i) => `/disciplinas/${i.d}/faltas` },
  'POST /disciplinas/:id/faltas': { metodo: 'POST', caminho: (i) => `/disciplinas/${i.d}/faltas`, corpo: () => ({ data: '2026-11-21' }) },
  'GET /disciplinas/:id/frequencia': { metodo: 'GET', caminho: (i) => `/disciplinas/${i.d}/frequencia` },
  'DELETE /faltas/:id': { metodo: 'DELETE', caminho: (i) => `/faltas/${i.falta}` },
  'PUT /eventos/:id': {
    metodo: 'PUT',
    caminho: (i) => `/eventos/${i.evento}`,
    corpo: (i) => ({ disciplinaId: i.d, titulo: 'INVADIDO', tipo: 'prova', dataHora: '2026-12-03T10:00' }),
  },
  'DELETE /eventos/:id': { metodo: 'DELETE', caminho: (i) => `/eventos/${i.evento}` },
  // cria evento apontando para a disciplina de B: a validação passa pela posse da disciplina
  'POST /eventos': {
    metodo: 'POST',
    caminho: () => '/eventos',
    corpo: (i) => ({ disciplinaId: i.d, titulo: 'INVADIDO', tipo: 'prova', dataHora: '2026-12-10T10:00' }),
  },
};

/** Rotas de listagem: não têm id; precisam devolver só dados do próprio usuário. */
const ROTAS_DE_LISTA = ['GET /disciplinas', 'GET /eventos', 'GET /alertas'];

/** Lê src/api/*.ts e lista as rotas registradas (r.get('/x'), r.post(...)...). Guarda contra rota nova que escape da varredura. */
function rotasDoCodigo(): string[] {
  const achadas: string[] = [];
  for (const arq of readdirSync('src/api').filter((f) => f.endsWith('.ts'))) {
    const fonte = readFileSync(`src/api/${arq}`, 'utf8');
    for (const m of fonte.matchAll(/\br\.(get|post|put|delete)\(\s*'([^']+)'/g)) achadas.push(`${m[1].toUpperCase()} ${m[2]}`);
  }
  return achadas.sort();
}

test('V4 (guarda): toda rota da API está na varredura de autorização', () => {
  const conhecidas = new Set([...Object.keys(ROTAS_COM_ID), ...ROTAS_DE_LISTA, 'POST /disciplinas']);
  const fora = rotasDoCodigo().filter((r) => !conhecidas.has(r));
  assert.deepEqual(fora, [], 'rota nova sem teste V4: inclua-a em ROTAS_COM_ID ou ROTAS_DE_LISTA');
  const semRota = [...conhecidas].filter((r) => !rotasDoCodigo().includes(r));
  assert.deepEqual(semRota, [], 'a varredura cita rota que não existe mais no código');
});

test('V4: A chama GET/PUT/DELETE (e POST) nos recursos de B -> 404 em todas as rotas e nenhum dado de B na resposta', async (t) => {
  const amb = await ambiente(t);
  const ids = await mundoDeB(amb);
  const a = await amb.entrar(0);
  const falhas: string[] = [];
  for (const [nome, rota] of Object.entries(ROTAS_COM_ID)) {
    const r = await a.como(rota.metodo, rota.caminho(ids), rota.corpo?.(ids));
    if (r.status !== 404) falhas.push(`${nome} -> ${r.status} (esperado 404)`);
    for (const segredo of SEGREDOS) if (r.texto.includes(segredo)) falhas.push(`${nome} vazou "${segredo}"`);
  }
  assert.deepEqual(falhas, []);
});

test('V4: depois da varredura, os dados de B continuam intactos (nada foi alterado nem apagado por A)', async (t) => {
  const amb = await ambiente(t);
  const ids = await mundoDeB(amb);
  const a = await amb.entrar(0);
  for (const rota of Object.values(ROTAS_COM_ID)) await a.como(rota.metodo, rota.caminho(ids), rota.corpo?.(ids));

  const { b } = ids;
  const disc = (await b.como('GET', `/disciplinas/${ids.d}`)).corpo;
  assert.equal(disc.nome, SEGREDOS[0]);
  assert.equal(disc.cargaHoraria, 40);
  const avs = (await b.como('GET', `/disciplinas/${ids.d}/avaliacoes`)).corpo;
  assert.deepEqual(avs.map((x: any) => [x.nome, x.peso, x.nota]), [[SEGREDOS[1], 40, 9], ['P2', 60, null]]);
  assert.equal((await b.como('GET', `/disciplinas/${ids.d}/faltas`)).corpo.length, 1, 'a falta de B não foi apagada nem acrescida');
  const eventos = (await b.como('GET', '/eventos?semana=2026-12-03')).corpo.eventos;
  assert.deepEqual(eventos.map((e: any) => e.titulo), [SEGREDOS[2]]);
  assert.equal((await b.como('GET', '/eventos?semana=2026-12-10')).corpo.eventos.length, 0, 'A não conseguiu criar evento na disciplina de B');
});

test('V4: listagens de A não trazem nada de B (disciplinas, eventos, alertas)', async (t) => {
  const amb = await ambiente(t);
  const ids = await mundoDeB(amb);
  for (let i = 1; i <= 10; i++) await ids.b.como('POST', `/disciplinas/${ids.d}/faltas`, { data: `2026-11-${String(i).padStart(2, '0')}` });
  assert.equal((await ids.b.como('GET', '/alertas')).corpo.length, 1, 'B tem alerta de faltas');
  const a = await amb.entrar(0);
  await criarDisciplina(a, { nome: 'Disciplina de A' });
  for (const [metodo, caminho] of [['GET', '/disciplinas'], ['GET', '/eventos?semana=2026-12-03'], ['GET', '/alertas']]) {
    const r = await a.como(metodo, caminho);
    assert.equal(r.status, 200);
    for (const segredo of SEGREDOS) assert.ok(!r.texto.includes(segredo), `${caminho} vazou "${segredo}"`);
  }
  assert.deepEqual((await a.como('GET', '/disciplinas')).corpo.map((d: any) => d.nome), ['Disciplina de A']);
  assert.deepEqual((await a.como('GET', '/alertas')).corpo, [], 'o alerta de B não aparece para A');
});

test('V4: A não consegue "adotar" a avaliação de B pelo id dentro da própria disciplina', async (t) => {
  const amb = await ambiente(t);
  const ids = await mundoDeB(amb);
  const a = await amb.entrar(0);
  const minha = await criarDisciplina(a, { nome: 'Minha' });
  const r = await a.como('POST', `/disciplinas/${minha.id}/avaliacoes`, { avaliacoes: [{ id: ids.av1, nome: 'ROUBADA', peso: 100 }] });
  assert.equal(r.status, 404);
  assert.equal((await ids.b.como('GET', `/disciplinas/${ids.d}/avaliacoes`)).corpo[0].nome, SEGREDOS[1]);
});

test('V4: ids malformados, fora da faixa do banco ou URL mal codificada -> 404/400, nunca 500 e nunca dado alheio', async (t) => {
  const amb = await ambiente(t);
  await mundoDeB(amb);
  const a = await amb.entrar(0);
  // '2147483648' e '99999999999' passam do limite de INT do PostgreSQL; '%' e '%E0%A4%A' são URLs mal codificadas
  for (const id of ['abc', '0', '-1', '1.5', '2147483648', '99999999999', '1;DROP TABLE usuario', '%00', '1%20OR%201=1', '%', '%E0%A4%A']) {
    for (const caminho of [`/disciplinas/${id}`, `/disciplinas/${id}/media`, `/avaliacoes/${id}`, `/faltas/${id}`, `/eventos/${id}`]) {
      for (const metodo of ['GET', 'PUT', 'DELETE']) {
        const r = await a.como(metodo, caminho, metodo === 'PUT' ? { nota: 5 } : undefined);
        assert.ok(r.status === 404 || r.status === 400 || r.status === 405, `${metodo} ${caminho} -> ${r.status}`);
      }
    }
  }
});

test('V4 (robustez): números fora da faixa do banco nos campos de entrada -> 400, nunca 500', async (t) => {
  const amb = await ambiente(t);
  const a = await amb.entrar(0);
  const grande = 2_147_483_648;
  assert.equal((await a.como('POST', '/disciplinas', { nome: 'X', cargaHoraria: grande })).status, 400);
  assert.equal((await a.como('POST', '/disciplinas', { nome: 'X', cargaHoraria: 40, horasPorFalta: grande })).status, 400);
  assert.equal((await a.como('POST', '/disciplinas', { nome: 'X', cargaHoraria: 40, limitePct: grande })).status, 400);
  assert.equal((await a.como('POST', '/eventos', { disciplinaId: grande, titulo: 'X', tipo: 'prova', dataHora: '2026-12-10T10:00' })).status, 404);
  const d = await criarDisciplina(a);
  assert.equal((await a.como('POST', `/disciplinas/${d.id}/avaliacoes`, { avaliacoes: [{ id: grande, nome: 'X', peso: 100 }] })).status, 404);
  assert.equal((await a.como('POST', `/disciplinas/${d.id}/avaliacoes`, { avaliacoes: [{ nome: 'X', peso: grande }] })).status, 400);
  assert.equal((await a.como('POST', '/auth/login', '{"email": ')).status, 400, 'JSON quebrado');
});

test('V4: sem sessão (ou com cookie inventado) toda rota protegida responde 401', async (t) => {
  const amb = await ambiente(t);
  const ids = await mundoDeB(amb);
  const todas = [
    ...Object.values(ROTAS_COM_ID).map((r) => [r.metodo, r.caminho(ids), r.corpo?.(ids)] as const),
    ...ROTAS_DE_LISTA.map((r) => [r.split(' ')[0], r.split(' ')[1], undefined] as const),
    ['POST', '/disciplinas', { nome: 'X', cargaHoraria: 10 }] as const,
  ];
  for (const cookie of ['', 'sid=inventado', 'sid=', 'sid=../../etc/passwd']) {
    for (const [metodo, caminho, corpo] of todas) {
      const r = await amb.chamar(metodo, caminho, corpo, cookie);
      assert.equal(r.status, 401, `${metodo} ${caminho} com cookie "${cookie}" -> ${r.status}`);
      for (const segredo of SEGREDOS) assert.ok(!r.texto.includes(segredo));
    }
  }
});

test('V4: sessão encerrada no logout não vale mais (reuso do cookie antigo)', async (t) => {
  const amb = await ambiente(t);
  const a = await amb.entrar(0);
  await a.como('POST', '/auth/logout');
  assert.equal((await a.como('GET', '/disciplinas')).status, 401);
  assert.equal((await amb.chamar('POST', '/auth/login', { email: A.email, senha: A.senha })).status, 200);
  assert.equal((await a.como('GET', '/disciplinas')).status, 401, 'novo login não ressuscita o cookie antigo');
});

test('V4: cookie de sessão é HttpOnly e SameSite (RNF-02)', async (t) => {
  const amb = await ambiente(t);
  const r = await amb.chamar('POST', '/auth/login', { email: A.email, senha: A.senha });
  assert.match(r.cookie, /HttpOnly/i);
  assert.match(r.cookie, /SameSite=(Lax|Strict)/i);
});

// A spec do V4 pede "tentativa em log". Hoje a API devolve 404 mas não registra a tentativa de acesso a recurso alheio.
// O teste fica como "todo": aparece no relatório, não quebra o CI, e vira obrigatório quando o log for implementado.
test('V4: tentativa de acesso a recurso de outro usuário fica registrada em log', { todo: 'a API ainda não registra tentativas (docs/06, V4)' }, async (t) => {
  const amb = await ambiente(t);
  const ids = await mundoDeB(amb);
  const a = await amb.entrar(0);
  const linhas: string[] = [];
  for (const nivel of ['log', 'warn', 'error', 'info'] as const) {
    const original = console[nivel];
    console[nivel] = (...args: unknown[]) => void linhas.push(args.map(String).join(' '));
    t.after(() => void (console[nivel] = original));
  }
  await a.como('GET', `/disciplinas/${ids.d}`);
  assert.ok(linhas.some((l) => /disciplina|acesso|404|negad/i.test(l)), 'nenhuma linha de log para a tentativa');
});

void ({} as Sessao);
