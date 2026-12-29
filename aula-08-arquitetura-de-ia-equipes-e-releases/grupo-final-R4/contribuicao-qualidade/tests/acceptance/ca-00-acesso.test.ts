// Critérios de aceite do R00 (spec.md, seção 4): login, sessão e isolamento. Teste caixa-preta via HTTP.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { A, B, MIN, ambiente, criarDisciplina } from './suporte.ts';

test('CA-00a: estudante cadastrado informa senha errada -> "e-mail ou senha inválidos"; nenhuma sessão criada', async (t) => {
  const amb = await ambiente(t);
  const r = await amb.chamar('POST', '/auth/login', { email: A.email, senha: 'senha-errada' });
  assert.equal(r.status, 401);
  assert.equal(r.corpo.erro, 'e-mail ou senha inválidos');
  assert.equal(r.cookie, '', 'não pode emitir cookie de sessão');
  // sem sessão, nada é acessível
  assert.equal((await amb.chamar('GET', '/disciplinas')).status, 401);
  // a mensagem não revela se o e-mail existe
  const outro = await amb.chamar('POST', '/auth/login', { email: 'ninguem@exemplo.test', senha: 'qualquer' });
  assert.deepEqual(outro.corpo, r.corpo);
});

test('CA-00a (robustez): corpo vazio, tipos errados e tentativa de injeção de SQL não criam sessão nem geram erro 500', async (t) => {
  const amb = await ambiente(t);
  const casos: unknown[] = [undefined, {}, { email: null, senha: null }, { email: 123, senha: ['x'] }, { email: "' OR 1=1 --", senha: "' OR '1'='1" }];
  for (const corpo of casos) {
    const r = await amb.chamar('POST', '/auth/login', corpo);
    assert.ok(r.status === 401 || r.status === 400, `status ${r.status} para ${JSON.stringify(corpo)}`);
    assert.equal(r.cookie, '');
  }
});

test('CA-00b: sessão sem uso há 31 min -> qualquer requisição recebe 401', async (t) => {
  const amb = await ambiente(t);
  const eu = await amb.entrar();
  amb.avancar(31 * MIN);
  const r = await eu.como('GET', '/disciplinas');
  assert.equal(r.status, 401);
  assert.equal(r.corpo.erro, 'sessão expirada');
  // escrita também é recusada
  assert.equal((await eu.como('POST', '/disciplinas', { nome: 'X', cargaHoraria: 10 })).status, 401);
});

test('CA-00b (limite): 29 min de inatividade ainda mantém a sessão; cada uso renova o relógio', async (t) => {
  const amb = await ambiente(t);
  const eu = await amb.entrar();
  for (let i = 0; i < 3; i++) {
    amb.avancar(29 * MIN);
    assert.equal((await eu.como('GET', '/disciplinas')).status, 200, `uso ${i + 1}`);
  }
});

test('R00: sessão expirada não apaga dados já salvos; novo login os mostra', async (t) => {
  const amb = await ambiente(t);
  const eu = await amb.entrar();
  await criarDisciplina(eu, { nome: 'Álgebra' });
  amb.avancar(40 * MIN);
  assert.equal((await eu.como('GET', '/disciplinas')).status, 401);
  const novo = await amb.entrar();
  assert.deepEqual((await novo.como('GET', '/disciplinas')).corpo.map((d: any) => d.nome), ['Álgebra']);
});

test('CA-00c: A pede uma disciplina de B pelo ID -> 404, sem dado de B', async (t) => {
  const amb = await ambiente(t);
  const a = await amb.entrar(0);
  const b = await amb.entrar(1);
  const disc = await criarDisciplina(b, { nome: 'Disciplina Reservada de B', cargaHoraria: 60 });
  const r = await a.como('GET', `/disciplinas/${disc.id}`);
  assert.equal(r.status, 404);
  assert.ok(!r.texto.includes('Reservada'), 'a resposta não pode vazar dado de B');
  assert.deepEqual((await a.como('GET', '/disciplinas')).corpo, []);
});

test('R00: 5 tentativas erradas em 15 min bloqueiam o login daquele e-mail por 15 min (e só dele)', async (t) => {
  const amb = await ambiente(t);
  for (let i = 0; i < 5; i++) {
    assert.equal((await amb.chamar('POST', '/auth/login', { email: A.email, senha: 'errada' })).status, 401);
    amb.avancar(MIN);
  }
  const bloqueado = await amb.chamar('POST', '/auth/login', { email: A.email, senha: A.senha });
  assert.equal(bloqueado.status, 429, 'bloqueado mesmo com a senha certa');
  assert.equal(bloqueado.cookie, '');
  // outro e-mail não é afetado
  assert.equal((await amb.chamar('POST', '/auth/login', { email: B.email, senha: B.senha })).status, 200);
  // o bloqueio começa na 5ª falha (t = 4 min) e dura 15 min (até t = 19 min); agora t = 5 min
  amb.avancar(9 * MIN); // t = 14 min: ainda bloqueado
  assert.equal((await amb.chamar('POST', '/auth/login', { email: A.email, senha: A.senha })).status, 429);
  amb.avancar(6 * MIN); // t = 20 min: liberado
  assert.equal((await amb.chamar('POST', '/auth/login', { email: A.email, senha: A.senha })).status, 200);
});
