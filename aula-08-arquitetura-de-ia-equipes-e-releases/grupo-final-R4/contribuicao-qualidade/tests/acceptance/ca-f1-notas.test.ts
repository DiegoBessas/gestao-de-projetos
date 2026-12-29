// Critérios de aceite da F1 (R01, R02, R03, R10). Cada teste segue o "Dado / Quando / Então" da spec.md, seção 4.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ambiente, criarAvaliacoes, criarDisciplina, lancar } from './suporte.ts';

test('CA-01a: notas 8,0 (40%) e 6,0 (60%) -> média 6,8', async (t) => {
  const amb = await ambiente(t);
  const eu = await amb.entrar();
  const d = await criarDisciplina(eu);
  const [p1, p2] = await criarAvaliacoes(eu, d.id, [{ nome: 'P1', peso: 40 }, { nome: 'P2', peso: 60 }]);
  await lancar(eu, p1.id, 8);
  await lancar(eu, p2.id, 6);
  const m = (await eu.como('GET', `/disciplinas/${d.id}/media`)).corpo;
  assert.deepEqual(m, { media: 6.8, parcial: false, pendentes: [] });
});

test('CA-01b: 2 de 3 avaliações lançadas -> média parcial usa só as lançadas e sinaliza a pendente', async (t) => {
  const amb = await ambiente(t);
  const eu = await amb.entrar();
  const d = await criarDisciplina(eu);
  const [p1, p2, trab] = await criarAvaliacoes(eu, d.id, [{ nome: 'P1', peso: 30 }, { nome: 'P2', peso: 30 }, { nome: 'Trabalho', peso: 40 }]);
  await lancar(eu, p1.id, 8);
  await lancar(eu, p2.id, 6);
  const m = (await eu.como('GET', `/disciplinas/${d.id}/media`)).corpo;
  assert.equal(m.media, 7, '(8,0 × 30 + 6,0 × 30) ÷ 60 = 7,0: a avaliação pendente não entra como zero');
  assert.equal(m.parcial, true);
  assert.deepEqual(m.pendentes, [{ id: trab.id, nome: 'Trabalho' }]);
});

test('CA-01b (borda): nenhuma nota lançada -> sem média (não vira 0,0) e todas as avaliações pendentes', async (t) => {
  const amb = await ambiente(t);
  const eu = await amb.entrar();
  const d = await criarDisciplina(eu);
  await criarAvaliacoes(eu, d.id, [{ nome: 'P1', peso: 50 }, { nome: 'P2', peso: 50 }]);
  const m = (await eu.como('GET', `/disciplinas/${d.id}/media`)).corpo;
  assert.equal(m.media, null);
  assert.equal(m.parcial, true);
  assert.equal(m.pendentes.length, 2);
});

test('CA-01c (provisório, P1): notas 7,0 (50%) e 6,3 (50%), média exata 6,65 -> 6,7', async (t) => {
  const amb = await ambiente(t);
  const eu = await amb.entrar();
  const d = await criarDisciplina(eu);
  const [p1, p2] = await criarAvaliacoes(eu, d.id, [{ nome: 'P1', peso: 50 }, { nome: 'P2', peso: 50 }]);
  await lancar(eu, p1.id, 7);
  await lancar(eu, p2.id, 6.3);
  assert.equal((await eu.como('GET', `/disciplinas/${d.id}/media`)).corpo.media, 6.7);
});

test('CA-02a: média de aprovação 6,0; nota 1,0 com peso 50% -> "inalcançável" (precisaria de 11,0)', async (t) => {
  const amb = await ambiente(t);
  const eu = await amb.entrar();
  const d = await criarDisciplina(eu, { mediaAprovacao: 6 });
  const [p1] = await criarAvaliacoes(eu, d.id, [{ nome: 'P1', peso: 50 }, { nome: 'P2', peso: 50 }]);
  await lancar(eu, p1.id, 1);
  const s = (await eu.como('GET', `/disciplinas/${d.id}/simulacao`)).corpo;
  assert.deepEqual(s, { resultado: 'inalcançável', notaNecessaria: 11 });
});

test('R02 (fluxo F1, passo 5; P5 pede CA próprio): média já garantida -> "aprovado com qualquer nota"', async (t) => {
  const amb = await ambiente(t);
  const eu = await amb.entrar();
  const d = await criarDisciplina(eu);
  const [p1] = await criarAvaliacoes(eu, d.id, [{ nome: 'P1', peso: 60 }, { nome: 'P2', peso: 40 }]);
  await lancar(eu, p1.id, 10); // 10,0 × 60% = 6,0: a média 6,0 já está garantida
  assert.equal((await eu.como('GET', `/disciplinas/${d.id}/simulacao`)).corpo.resultado, 'aprovado com qualquer nota');
});

test('R02: nota necessária fica entre 0 e 10 e é a mínima que fecha a média', async (t) => {
  const amb = await ambiente(t);
  const eu = await amb.entrar();
  const d = await criarDisciplina(eu);
  const [p1] = await criarAvaliacoes(eu, d.id, [{ nome: 'P1', peso: 50 }, { nome: 'P2', peso: 50 }]);
  await lancar(eu, p1.id, 4);
  // (4,0 × 50 + x × 50) ÷ 100 >= 6,0  ->  x = 8,0
  assert.deepEqual((await eu.como('GET', `/disciplinas/${d.id}/simulacao`)).corpo, { resultado: 'nota necessária', notaNecessaria: 8 });
});

test('CA-03a: pesos 40% + 50% -> bloqueado com "pesos somam 90%" e nada é salvo', async (t) => {
  const amb = await ambiente(t);
  const eu = await amb.entrar();
  const d = await criarDisciplina(eu);
  const r = await eu.como('POST', `/disciplinas/${d.id}/avaliacoes`, { avaliacoes: [{ nome: 'P1', peso: 40 }, { nome: 'P2', peso: 50 }] });
  assert.equal(r.status, 400);
  assert.match(r.corpo.erro, /pesos somam 90%/);
  assert.deepEqual((await eu.como('GET', `/disciplinas/${d.id}/avaliacoes`)).corpo, []);
});

test('CA-03a (bordas): 110%, peso negativo, peso decimal e lista vazia também são rejeitados', async (t) => {
  const amb = await ambiente(t);
  const eu = await amb.entrar();
  const d = await criarDisciplina(eu);
  const enviar = (avaliacoes: unknown) => eu.como('POST', `/disciplinas/${d.id}/avaliacoes`, { avaliacoes });
  assert.match((await enviar([{ nome: 'A', peso: 60 }, { nome: 'B', peso: 50 }])).corpo.erro, /pesos somam 110%/);
  assert.equal((await enviar([{ nome: 'A', peso: -10 }, { nome: 'B', peso: 110 }])).status, 400);
  assert.equal((await enviar([{ nome: 'A', peso: 99.5 }, { nome: 'B', peso: 0.5 }])).status, 400);
  assert.equal((await enviar([])).status, 400);
  assert.equal((await enviar([{ nome: '  ', peso: 100 }])).status, 400);
  assert.deepEqual((await eu.como('GET', `/disciplinas/${d.id}/avaliacoes`)).corpo, []);
});

test('CA-03b: avaliação cadastrada; lançar nota 11 -> rejeitada com mensagem e a nota anterior permanece', async (t) => {
  const amb = await ambiente(t);
  const eu = await amb.entrar();
  const d = await criarDisciplina(eu);
  const [p1] = await criarAvaliacoes(eu, d.id, [{ nome: 'P1', peso: 100 }]);
  await lancar(eu, p1.id, 7.5);
  const r = await lancar(eu, p1.id, 11);
  assert.equal(r.status, 400);
  assert.match(r.corpo.erro, /entre 0 e 10/);
  assert.equal((await eu.como('GET', `/disciplinas/${d.id}/avaliacoes`)).corpo[0].nota, 7.5);
});

test('CA-03b (bordas): 0 e 10 valem; -0,1, 10,1, mais de 1 casa decimal e texto são rejeitados', async (t) => {
  const amb = await ambiente(t);
  const eu = await amb.entrar();
  const d = await criarDisciplina(eu);
  const [p1] = await criarAvaliacoes(eu, d.id, [{ nome: 'P1', peso: 100 }]);
  assert.equal((await lancar(eu, p1.id, 0)).status, 200);
  assert.equal((await lancar(eu, p1.id, 10)).status, 200);
  for (const ruim of [-0.1, 10.1, 6.55, 'abc', '']) {
    const r = await lancar(eu, p1.id, ruim);
    // '' é "apagar a nota" na interface (null); aqui só exigimos que nada vire 500
    assert.ok(r.status === 400 || r.status === 200, `status ${r.status} para ${JSON.stringify(ruim)}`);
    if (ruim !== '') assert.equal(r.status, 400, `deveria rejeitar ${JSON.stringify(ruim)}`);
  }
  assert.equal((await lancar(eu, p1.id, '6,5')).status, 200, 'vírgula decimal (padrão brasileiro) é aceita');
  assert.equal((await eu.como('GET', `/disciplinas/${d.id}/avaliacoes`)).corpo[0].nota, 6.5);
});

test('CA-10a: média 6,8 com pesos 40/60; muda para 50/50 -> 7,0 e histórico gravado', async (t) => {
  const amb = await ambiente(t);
  const eu = await amb.entrar();
  const d = await criarDisciplina(eu);
  const [p1, p2] = await criarAvaliacoes(eu, d.id, [{ nome: 'P1', peso: 40 }, { nome: 'P2', peso: 60 }]);
  await lancar(eu, p1.id, 8);
  await lancar(eu, p2.id, 6);
  assert.equal((await eu.como('GET', `/disciplinas/${d.id}/media`)).corpo.media, 6.8);

  const r = await eu.como('POST', `/disciplinas/${d.id}/avaliacoes`, {
    avaliacoes: [{ id: p1.id, nome: 'P1', peso: 50 }, { id: p2.id, nome: 'P2', peso: 50 }],
  });
  assert.equal(r.status, 201);
  assert.equal((await eu.como('GET', `/disciplinas/${d.id}/media`)).corpo.media, 7);
  // as notas lançadas sobrevivem à mudança de peso
  assert.deepEqual((await eu.como('GET', `/disciplinas/${d.id}/avaliacoes`)).corpo.map((a: any) => a.nota), [8, 6]);

  // O histórico não tem rota de leitura na API: confere direto na tabela.
  const { rows } = await amb.ctx.db.query('SELECT avaliacao_id, peso_anterior, peso_novo FROM historico_peso ORDER BY avaliacao_id');
  assert.deepEqual(rows, [
    { avaliacao_id: p1.id, peso_anterior: 40, peso_novo: 50 },
    { avaliacao_id: p2.id, peso_anterior: 60, peso_novo: 50 },
  ]);
});

test('CA-10a (borda): salvar de novo os mesmos pesos não grava histórico', async (t) => {
  const amb = await ambiente(t);
  const eu = await amb.entrar();
  const d = await criarDisciplina(eu);
  const [p1, p2] = await criarAvaliacoes(eu, d.id, [{ nome: 'P1', peso: 40 }, { nome: 'P2', peso: 60 }]);
  await eu.como('POST', `/disciplinas/${d.id}/avaliacoes`, { avaliacoes: [{ id: p1.id, nome: 'P1', peso: 40 }, { id: p2.id, nome: 'P2', peso: 60 }] });
  assert.equal((await amb.ctx.db.query('SELECT count(*)::int AS n FROM historico_peso')).rows[0].n, 0);
});
