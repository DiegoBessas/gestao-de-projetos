// Apoio dos testes de aceite (escritos por humanos; somente leitura para agentes, AGENTS.md regra 4).
// Cópia deliberada do ambiente de tests/unit/helpers.ts: o aceite não depende de arquivo que o Executor pode editar.
import type { TestContext } from 'node:test';
import type { AddressInfo } from 'node:net';
import { criarApp, type Email } from '../../src/api/app.ts';
import { criarDb } from '../../src/api/db.ts';
import { semear, USUARIOS_SINTETICOS } from '../../src/api/seed.ts';

export const MIN = 60_000;
export const HORA = 60 * MIN;
export const A = USUARIOS_SINTETICOS[0];
export const B = USUARIOS_SINTETICOS[1];

// Subir um PGlite (Postgres em WebAssembly) custa ~1-3 s; por isso cada arquivo de teste (um processo) cria o banco uma vez
// e o esvazia entre os testes. Os testes de um mesmo arquivo rodam em sequência, então não há disputa pelo banco.
let banco: Awaited<ReturnType<typeof criarDb>> | undefined;
const TABELAS = 'alerta_falta, falta, lembrete_envio, evento, historico_peso, avaliacao, disciplina, usuario';
async function bancoLimpo() {
  if (!banco) banco = await criarDb('');
  else await banco.query(`TRUNCATE ${TABELAS} RESTART IDENTITY CASCADE`);
  return banco;
}

/** Sobe a API real (PGlite em memória), com relógio controlado e e-mail simulado. "Hoje" = 26/11/2026 12:00 em Brasília. */
export async function ambiente(t: TestContext, inicio = '2026-11-26T12:00:00-03:00') {
  const db = await bancoLimpo();
  await semear(db);
  let agora = new Date(inicio);
  const emails: Email[] = [];
  const emailForaDoAr = { ativo: false, tentativas: 0 };
  const ctx = {
    db,
    agora: () => agora,
    enviarEmail: async (m: Email) => {
      emailForaDoAr.tentativas++;
      if (emailForaDoAr.ativo) throw new Error('serviço de e-mail fora do ar');
      emails.push(m);
    },
  };
  const server = criarApp(ctx).listen(0);
  const origem = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  // encerra o servidor mesmo quando o teste falha (senão o runner fica esperando)
  t.after(() => {
    server.closeAllConnections();
    server.close();
  });

  async function chamar(metodo: string, caminho: string, corpo?: unknown, cookie = '') {
    const r = await fetch(`${origem}/api${caminho}`, {
      method: metodo,
      headers: { 'content-type': 'application/json', cookie },
      body: corpo === undefined ? undefined : JSON.stringify(corpo),
    });
    const texto = await r.text();
    let json: any = null;
    try {
      json = texto ? JSON.parse(texto) : null;
    } catch {
      // resposta que não é JSON (por exemplo, página de erro HTML do Express): o teste decide se isso é aceitável
    }
    return { status: r.status, corpo: json, texto, cookie: r.headers.get('set-cookie') ?? '', tipo: r.headers.get('content-type') ?? '' };
  }

  /** Entra como o usuário sintético i (0 = A, 1 = B) e devolve uma função que chama a API com a sessão dele. */
  async function entrar(i = 0) {
    const u = USUARIOS_SINTETICOS[i];
    const r = await chamar('POST', '/auth/login', { email: u.email, senha: u.senha });
    const cookie = r.cookie.split(';')[0];
    return { cookie, como: (metodo: string, caminho: string, corpo?: unknown) => chamar(metodo, caminho, corpo, cookie) };
  }

  return {
    origem,
    ctx,
    emails,
    emailForaDoAr,
    chamar,
    entrar,
    avancar: (ms: number) => (agora = new Date(agora.getTime() + ms)),
  };
}

export type Ambiente = Awaited<ReturnType<typeof ambiente>>;
export type Sessao = Awaited<ReturnType<Ambiente['entrar']>>;

/** Cria uma disciplina e, se pedido, as avaliações (nome, peso) e devolve os ids. */
export async function criarDisciplina(eu: Sessao, dados: Record<string, unknown> = {}) {
  const r = await eu.como('POST', '/disciplinas', { nome: 'Cálculo I', cargaHoraria: 40, ...dados });
  if (r.status !== 201) throw new Error(`não criou a disciplina: ${r.status} ${r.texto}`);
  return r.corpo as { id: number; nome: string };
}

export async function criarAvaliacoes(eu: Sessao, disciplinaId: number, itens: { nome: string; peso: number }[]) {
  const r = await eu.como('POST', `/disciplinas/${disciplinaId}/avaliacoes`, { avaliacoes: itens });
  if (r.status !== 201) throw new Error(`não criou as avaliações: ${r.status} ${r.texto}`);
  return r.corpo as { id: number; nome: string; peso: number; nota: number | null }[];
}

export const lancar = (eu: Sessao, avaliacaoId: number, nota: number | string | null) =>
  eu.como('PUT', `/avaliacoes/${avaliacaoId}`, { nota });
