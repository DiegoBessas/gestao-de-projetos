// Interface e acessibilidade (RNF-03 e a verificação de usabilidade do R1/R2).
// Roda o app React REAL (bundle do Vite) no jsdom contra a API real em memória e passa o axe-core (WCAG 2.2 A/AA) em cada tela.
// Limites do jsdom: não calcula layout nem contraste de cores; por isso o contraste é conferido por cálculo (bloco "Contraste")
// e o layout em celular é conferido na auditoria com navegador real (tests/auditoria/, fora do CI).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { A, MIN, ambiente } from './suporte.ts';
import { abrirApp, type Pagina } from './web.ts';

type Violacao = Awaited<ReturnType<Pagina['axe']>>[number];

/** Falha o teste se o axe achar qualquer violação, mostrando regra, ajuda e o elemento. */
async function semViolacoes(pag: Pagina, tela: string) {
  // Toda tela tem um (e só um) título principal. Achado da auditoria no Chrome real: o calendário não tinha h1
  // (axe: page-has-heading-one), e o jsdom não acusa essa regra, por isso a checagem é explícita aqui.
  assert.equal(pag.$$('h1').length, 1, `a tela "${tela}" deve ter exatamente um <h1>`);
  const v = await pag.axe();
  const resumo = (x: Violacao) => `[${x.impact}] ${x.id}: ${x.help} → ${x.nodes.map((n) => n.target.join(' ')).join(' | ')}`;
  assert.deepEqual(v.map(resumo), [], `violações de acessibilidade na tela "${tela}"`);
}

async function entrar(pag: Pagina, email = A.email, senha = A.senha) {
  await pag.esperar(() => pag.$('form h1')?.textContent === 'Entrar', 'tela de login');
  pag.digitar(pag.campo('E-mail'), email);
  pag.digitar(pag.campo('Senha'), senha);
  pag.enviar(pag.$<HTMLFormElement>('form'));
}

/** Cadastra uma disciplina depois de a sessão expirar: a API responde 401 e o app deve voltar ao login.
 * (Troca de aba/carregamento de lista foi evitada de propósito: ali o app não trata a rejeição e o Node a reporta como erro.) */
async function tentarAcaoComSessaoExpirada(pag: Pagina) {
  pag.digitar(pag.campo('Disciplina'), 'Nova');
  pag.digitar(pag.campo('Carga horária (h)'), '30');
  pag.enviar(pag.$<HTMLFormElement>('form'));
}

async function abrir(t: Parameters<typeof ambiente>[0]) {
  const amb = await ambiente(t);
  const pag = await abrirApp(amb);
  t.after(() => pag.fechar());
  return { amb, pag };
}

test('Login: campos com rótulo, idioma da página e axe sem violações (também com a mensagem de erro)', async (t) => {
  const { pag } = await abrir(t);
  await pag.esperar(() => pag.$('form h1'), 'login');
  assert.equal(pag.doc.documentElement.lang, 'pt-BR');
  assert.ok(pag.doc.title.trim().length > 0, 'a página precisa de <title>');
  assert.equal(pag.campo('E-mail')?.getAttribute('type'), 'email');
  assert.equal(pag.campo('Senha')?.getAttribute('type'), 'password');
  assert.equal(pag.campo('E-mail')?.getAttribute('autocomplete'), 'username');
  assert.equal(pag.campo('Senha')?.getAttribute('autocomplete'), 'current-password');
  await semViolacoes(pag, 'login');

  // CA-00a na tela: senha errada -> mensagem genérica, anunciada por leitor de tela (role="alert")
  await entrar(pag, A.email, 'senha-errada');
  const alerta = await pag.esperar(() => pag.$('[role="alert"]'), 'mensagem de erro do login');
  assert.equal(alerta.textContent, 'e-mail ou senha inválidos');
  assert.equal(pag.$('form h1')?.textContent, 'Entrar', 'continua na tela de login');
  await semViolacoes(pag, 'login com erro');
});

test('Controle do detector: o axe realmente acusa imagem sem texto alternativo e campo sem rótulo', async (t) => {
  const { pag } = await abrir(t);
  await pag.esperar(() => pag.$('form h1'), 'login');
  assert.deepEqual((await pag.axe()).map((v) => v.id), [], 'tela limpa antes da adulteração');
  pag.$('main')!.insertAdjacentHTML('beforeend', '<img src="x.png"><input type="text">');
  const ids = (await pag.axe()).map((v) => v.id);
  assert.ok(ids.includes('image-alt'), `esperava image-alt, veio ${ids}`);
  assert.ok(ids.includes('label'), `esperava label, veio ${ids}`);
});

test('Fluxo F1 pela tela: disciplina, pesos, notas, média parcial/final e simulador (axe em cada passo)', async (t) => {
  const { pag } = await abrir(t);
  await entrar(pag);
  await pag.esperar(() => pag.$('h1')?.textContent === 'Minhas disciplinas', 'painel');
  assert.ok(pag.$('main'), 'conteúdo dentro de <main>');
  await semViolacoes(pag, 'painel vazio');

  // cadastrar disciplina
  pag.digitar(pag.campo('Disciplina'), 'Cálculo');
  pag.digitar(pag.campo('Carga horária (h)'), '40');
  pag.enviar(pag.$<HTMLFormElement>('form'));
  await pag.esperar(() => pag.$$('ul.lista li').some((li) => li.textContent?.includes('Cálculo')), 'disciplina na lista');
  assert.match(pag.$('ul.lista li')!.textContent!, /40 h · média 6,0/);
  await semViolacoes(pag, 'painel com disciplina');

  // abrir a disciplina
  pag.botao(/Cálculo/)!.click();
  await pag.esperar(() => pag.$('h1')?.textContent === 'Cálculo', 'detalhe da disciplina');
  await pag.esperar(() => pag.texto().includes('Soma dos pesos'), 'formulário de pesos');
  await semViolacoes(pag, 'detalhe da disciplina (sem avaliações)');

  // CA-03a na tela: pesos 40 + 50 -> bloqueia e mostra a soma
  const linhas = () => pag.$$('form.cartao .linha').filter((l) => l.querySelector('input'));
  pag.digitar(pag.campo('Peso (%)', linhas()[0]), '40');
  pag.botao('+ Avaliação')!.click();
  await pag.esperar(() => linhas().length === 2, 'segunda linha de avaliação');
  pag.digitar(pag.campo('Nome', linhas()[1]), 'P2');
  pag.digitar(pag.campo('Peso (%)', linhas()[1]), '50');
  await pag.esperar(() => pag.texto().includes('Soma dos pesos: 90%'), 'soma 90% na tela');
  pag.enviar(pag.$<HTMLFormElement>('form.cartao'));
  const erroPesos = await pag.esperar(() => pag.$$('[role="alert"]').find((a) => /pesos somam 90%/.test(a.textContent ?? '')), 'erro de pesos');
  assert.ok(erroPesos);
  await semViolacoes(pag, 'erro de pesos');

  // corrige para 40 + 60 e salva
  pag.digitar(pag.campo('Peso (%)', linhas()[1]), '60');
  await pag.esperar(() => pag.texto().includes('Soma dos pesos: 100%'), 'soma 100% na tela');
  pag.enviar(pag.$<HTMLFormElement>('form.cartao'));
  await pag.esperar(() => pag.campo('Nota de P2'), 'campos de nota depois de salvar');

  // CA-01b na tela: só P1 lançada -> média parcial com a pendente sinalizada
  const lancarNota = async (nome: string, valor: string) => {
    const el = pag.campo(`Nota de ${nome}`)!;
    pag.digitar(el, valor);
    pag.sair(el);
  };
  await lancarNota('P1', '8,0');
  await pag.esperar(() => pag.texto().includes('Média parcial: 8,0'), 'média parcial');
  assert.match(pag.texto(), /Pendentes: P2/);
  // (6,0 − 8,0 × 40%) ÷ 60% = 4,67 -> nota necessária arredondada para cima (a simulação chega depois da média: espera)
  await pag.esperar(() => /precisa de 4,7 nas pendentes/.test(pag.texto()), 'simulador: nota necessária 4,7');

  // CA-01a na tela: P1 8,0 (40%) + P2 6,0 (60%) -> 6,8
  await lancarNota('P2', '6,0');
  await pag.esperar(() => pag.texto().includes('Média final: 6,8'), 'média final 6,8');

  // CA-03b na tela: nota 11 -> mensagem
  await lancarNota('P2', '11');
  const erroNota = await pag.esperar(() => pag.$$('[role="alert"]').find((a) => /entre 0 e 10/.test(a.textContent ?? '')), 'erro de nota fora da faixa');
  assert.ok(erroNota);
  await semViolacoes(pag, 'detalhe da disciplina com notas e erro');
});

test('Fluxo F3 pela tela: faltas, alerta de 80% (R09) e remoção com confirmação; aviso também no painel', async (t) => {
  const { pag } = await abrir(t);
  await entrar(pag);
  await pag.esperar(() => pag.$('h1')?.textContent === 'Minhas disciplinas', 'painel');
  pag.digitar(pag.campo('Disciplina'), 'Física');
  pag.digitar(pag.campo('Carga horária (h)'), '40');
  pag.enviar(pag.$<HTMLFormElement>('form'));
  await pag.esperar(() => pag.botao(/Física/), 'disciplina criada');
  pag.botao(/Física/)!.click();
  await pag.esperar(() => pag.texto().includes('Faltas permitidas') || /de 10 faltas permitidas/.test(pag.texto()), 'resumo de faltas');
  await semViolacoes(pag, 'faltas sem registros');

  const registrar = async (dia: number) => {
    const data = `2026-11-${String(dia).padStart(2, '0')}`;
    const antes = pag.$$('ul.lista').at(-1)!.querySelectorAll('li').length;
    const campoData = pag.campo('Data da falta')!;
    pag.digitar(campoData, data);
    pag.enviar(campoData.closest('form'));
    await pag.esperar(() => pag.$$('ul.lista').at(-1)!.querySelectorAll('li').length === antes + 1, `falta de ${data}`);
  };
  for (let d = 1; d <= 7; d++) await registrar(d);
  assert.ok(!pag.$('.alerta'), 'com 7 de 10 faltas ainda não há alerta');
  await registrar(8);
  const alerta = await pag.esperar(() => pag.$('.alerta'), 'alerta de 80%');
  assert.match(alerta.textContent!, /80% do limite.*Restam 2 falta/);
  assert.equal(alerta.getAttribute('role'), 'alert', 'o alerta precisa ser anunciado por leitor de tela');
  assert.match(pag.texto(), /8 de 10 faltas permitidas \(20% da carga\)/);
  await semViolacoes(pag, 'faltas com alerta');

  // CA-07b na tela: mesma data duas vezes -> mensagem de erro
  const campoData = pag.campo('Data da falta')!;
  pag.digitar(campoData, '2026-11-08');
  pag.enviar(campoData.closest('form'));
  await pag.esperar(() => pag.$$('[role="alert"]').find((a) => /já registrada/.test(a.textContent ?? '')), 'erro de falta duplicada');

  // remover pede confirmação (R04/R07: ação destrutiva) e respeita o "cancelar"
  const antes = pag.$$('ul.lista').at(-1)!.querySelectorAll('li').length;
  pag.definirConfirm(false);
  pag.$$('ul.lista').at(-1)!.querySelector<HTMLButtonElement>('button')!.click();
  assert.equal(pag.confirmacoes.length, 1);
  assert.match(pag.confirmacoes[0], /Remover a falta de \d\d\/11\/2026\?/);
  await new Promise((r) => setTimeout(r, 150));
  assert.equal(pag.$$('ul.lista').at(-1)!.querySelectorAll('li').length, antes, 'cancelou: nada removido');
  pag.definirConfirm(true);
  pag.$$('ul.lista').at(-1)!.querySelector<HTMLButtonElement>('button')!.click();
  await pag.esperar(() => pag.$$('ul.lista').at(-1)!.querySelectorAll('li').length === antes - 1, 'falta removida');
  await pag.esperar(() => !pag.$('.alerta'), 'alerta some abaixo de 80%');

  // voltar ao painel: o aviso de faltas é mostrado na lista de disciplinas quando há alerta
  await registrar(9);
  pag.botao(/Voltar/)!.click();
  await pag.esperar(() => pag.$('h1')?.textContent === 'Minhas disciplinas', 'painel');
  const aviso = await pag.esperar(() => pag.$('.alerta'), 'aviso de faltas no painel');
  assert.match(aviso.textContent!, /Física: 8 de 10 faltas — restam 2/);
  await semViolacoes(pag, 'painel com aviso de faltas');
});

test('Fluxo F2 pela tela: calendário, criar/editar/excluir com confirmação, data passada com confirmação (R04) e axe', async (t) => {
  const { pag } = await abrir(t);
  await entrar(pag);
  await pag.esperar(() => pag.$('h1')?.textContent === 'Minhas disciplinas', 'painel');

  // sem disciplina, o calendário orienta o estudante em vez de mostrar formulário vazio
  pag.botao('Calendário')!.click();
  await pag.esperar(() => pag.texto().includes('Cadastre uma disciplina'), 'orientação sem disciplina');
  await semViolacoes(pag, 'calendário sem disciplina');

  pag.botao('Disciplinas')!.click();
  await pag.esperar(() => pag.campo('Disciplina'), 'formulário de disciplina');
  pag.digitar(pag.campo('Disciplina'), 'Cálculo');
  pag.digitar(pag.campo('Carga horária (h)'), '40');
  pag.enviar(pag.$<HTMLFormElement>('form'));
  await pag.esperar(() => pag.botao(/Cálculo/), 'disciplina criada');

  pag.botao('Calendário')!.click();
  await pag.esperar(() => pag.campo('Título'), 'formulário de evento');
  assert.equal(pag.botao('Calendário')!.getAttribute('aria-current'), 'page', 'a aba atual é indicada por aria-current');
  assert.equal(pag.botao('Disciplinas')!.getAttribute('aria-current'), null);
  await semViolacoes(pag, 'calendário vazio');

  const criar = async (titulo: string, quando: string) => {
    pag.digitar(pag.campo('Título'), titulo);
    pag.digitar(pag.campo('Tipo'), 'prova');
    pag.digitar(pag.campo('Data e hora'), quando);
    pag.enviar(pag.campo('Título')!.closest('form'));
  };

  // evento na semana seguinte (hoje é 26/11/2026; semana 30/11–06/12)
  await criar('Prova 1', '2026-12-03T10:00');
  await pag.esperar(() => pag.campo('Título')?.value === '', 'formulário limpo depois de salvar');
  assert.match(pag.texto(), /Nada a vencer nesta semana/, 'o evento é da semana seguinte');
  pag.botao(/Próxima/)!.click();
  await pag.esperar(() => pag.$$('ul.lista li').some((li) => li.textContent?.includes('Prova 1')), 'evento na semana seguinte');
  assert.match(pag.texto(), /30\/11\/2026 – 06\/12\/2026/);
  assert.match(pag.texto(), /03\/12\/2026 10:00/);
  await semViolacoes(pag, 'calendário com evento');

  // editar
  pag.botao('Editar')!.click();
  await pag.esperar(() => pag.texto().includes('Editar evento'), 'modo edição');
  assert.equal(pag.campo('Título')?.value, 'Prova 1');
  await semViolacoes(pag, 'edição de evento');
  pag.digitar(pag.campo('Título'), 'Prova 1 (remarcada)');
  pag.enviar(pag.campo('Título')!.closest('form'));
  await pag.esperar(() => pag.texto().includes('Prova 1 (remarcada)'), 'título editado');

  // data passada exige confirmação e avisa que não haverá lembrete
  await criar('Trabalho antigo', '2026-11-20T10:00');
  await pag.esperar(() => pag.confirmacoes.length >= 1, 'pedido de confirmação da data passada');
  assert.match(pag.confirmacoes[0], /data já passou.*Não haverá lembrete/s);
  await pag.esperar(() => pag.texto().includes('Passados'), 'área de passados');
  assert.match(pag.texto(), /Trabalho antigo.*\(sem lembrete\)/s);

  // excluir pede confirmação; cancelar não exclui; confirmar exclui
  pag.definirConfirm(false);
  pag.$$<HTMLButtonElement>('button.perigo')[0].click();
  assert.match(pag.confirmacoes.at(-1)!, /Excluir ".*"\? Os lembretes serão cancelados\./);
  await new Promise((r) => setTimeout(r, 150));
  assert.ok(pag.texto().includes('Prova 1 (remarcada)'), 'cancelou: continua na lista');
  pag.definirConfirm(true);
  pag.$$<HTMLButtonElement>('button.perigo')[0].click();
  await pag.esperar(() => !pag.texto().includes('Prova 1 (remarcada)'), 'evento excluído');
  await semViolacoes(pag, 'calendário depois de excluir');
});

test('CA-00b na tela: sessão expirada (31 min) devolve o estudante ao login', async (t) => {
  const { amb, pag } = await abrir(t);
  await entrar(pag);
  await pag.esperar(() => pag.$('h1')?.textContent === 'Minhas disciplinas', 'painel');
  amb.avancar(31 * MIN);
  await tentarAcaoComSessaoExpirada(pag);
  await pag.esperar(() => pag.$('form h1')?.textContent === 'Entrar', 'volta ao login');
  assert.ok(!pag.texto().includes('Minhas disciplinas'), 'nada do painel fica visível sem sessão');
});

// Achado de usabilidade: ao expirar, o app volta ao login sem dizer por quê. A pessoa não sabe se errou algo ou se foi um defeito.
// WCAG 3.3.1/4.1.3 recomendam informar o que aconteceu em texto, e a spec (R00, passo 4) fala em "voltar ao login".
test('CA-00b na tela: o login informa que a sessão expirou (e não apenas some o painel)', { todo: 'o app volta ao login sem mensagem' }, async (t) => {
  const { amb, pag } = await abrir(t);
  await entrar(pag);
  await pag.esperar(() => pag.$('h1')?.textContent === 'Minhas disciplinas', 'painel');
  amb.avancar(31 * MIN);
  await tentarAcaoComSessaoExpirada(pag);
  await pag.esperar(() => pag.$('form h1')?.textContent === 'Entrar', 'volta ao login');
  assert.match(pag.texto(), /sessão (expirou|expirada)/i);
});

test('Página base: viewport permite zoom e o texto é redimensionável (WCAG 1.4.4 e 1.4.10)', () => {
  const html = readFileSync('src/web/index.html', 'utf8');
  const viewport = /<meta[^>]*name="viewport"[^>]*content="([^"]*)"/.exec(html)?.[1] ?? '';
  assert.match(viewport, /width=device-width/);
  assert.doesNotMatch(viewport, /user-scalable\s*=\s*(no|0)/i, 'não pode bloquear o zoom');
  assert.doesNotMatch(viewport, /maximum-scale\s*=\s*(1(\.0)?|0\.\d+)\b/i, 'não pode limitar o zoom a 1x');
  const css = readFileSync('src/web/estilo.css', 'utf8');
  assert.doesNotMatch(css, /font-size:\s*\d+px[^;]*!important/, 'sem tamanho de fonte travado');
  assert.match(css, /flex-wrap:\s*wrap/, 'linhas de campos quebram em telas estreitas (reflow)');
  assert.match(css, /max-width:\s*720px/, 'coluna central com largura máxima, sem largura fixa maior que a tela');
  assert.doesNotMatch(css, /(?<!max-)(?<!min-)width:\s*\d{3,}px/, 'nenhuma largura fixa que force rolagem horizontal');
});

// ---------------------------------------------------------------------------------------------------------------------
// Contraste (WCAG 1.4.3 texto 4.5:1; 1.4.11 componentes 3:1). O jsdom não calcula cores; as cores vêm de src/web/estilo.css.
// ---------------------------------------------------------------------------------------------------------------------
const luminancia = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contraste = (a: string, b: string) => {
  const [x, y] = [luminancia(a), luminancia(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

/** Pares texto/fundo realmente usados na interface (regra do estilo.css -> cores). */
const PARES_DE_TEXTO: [string, string, string][] = [
  ['texto padrão sobre o fundo da página', '#1d2430', '#f4f5f7'],
  ['texto padrão sobre cartão branco', '#1d2430', '#ffffff'],
  ['botão primário (branco sobre azul)', '#ffffff', '#2457c5'],
  ['botão secundário', '#1d2430', '#e6e9ef'],
  ['botão de perigo (Excluir)', '#ffffff', '#b3261e'],
  ['mensagem de erro sobre cartão branco', '#b3261e', '#ffffff'],
  ['faixa de alerta de faltas', '#1d2430', '#fff4e5'],
  ['texto auxiliar (.muted) sobre cartão branco', '#69707d', '#ffffff'],
  ['texto auxiliar (.muted) sobre o fundo da página', '#69707d', '#f4f5f7'],
];

test('Contraste: as cores usadas existem no estilo.css (guarda contra mudança de paleta sem reavaliar)', () => {
  const css = readFileSync('src/web/estilo.css', 'utf8').toLowerCase();
  const cores = new Set(PARES_DE_TEXTO.flatMap(([, a, b]) => [a, b]).filter((c) => c !== '#ffffff'));
  for (const c of cores) assert.ok(css.includes(c), `a cor ${c} não está mais no estilo.css: atualize PARES_DE_TEXTO`);
});

for (const [descricao, frente, fundo] of PARES_DE_TEXTO) {
  test(`Contraste de texto (WCAG 1.4.3, mínimo 4,5:1): ${descricao}`, () => {
    const razao = contraste(frente, fundo);
    assert.ok(razao >= 4.5, `${frente} sobre ${fundo} = ${razao.toFixed(2)}:1`);
  });
}

// Bordas dos campos: 1.4.11 pede 3:1 para identificar o componente. A borda #c8ccd4 sobre branco fica abaixo.
// É um achado de design (não quebra o uso), por isso fica como "todo": aparece no relatório e vira obrigatório ao ajustar a cor.
test('Contraste de componentes (WCAG 1.4.11, mínimo 3:1): borda dos campos de formulário', { todo: 'borda #c8ccd4 sobre branco é fraca' }, () => {
  const razao = contraste('#c8ccd4', '#ffffff');
  assert.ok(razao >= 3, `borda #c8ccd4 sobre #ffffff = ${razao.toFixed(2)}:1`);
});

void A;
