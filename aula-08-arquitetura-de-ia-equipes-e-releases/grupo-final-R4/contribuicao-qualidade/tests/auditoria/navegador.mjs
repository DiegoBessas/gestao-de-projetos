// Auditoria com navegador REAL (Chrome/Chromium): contraste de cores, rolagem horizontal em celular, tamanho dos alvos de toque
// e capturas de tela. Roda sob demanda, fora do CI (precisa de um Chrome instalado).
//
//   1) npm run build && PORT=3100 node src/api/server.ts      (API + front, com o usuário sintético do seed)
//   2) npm i --no-save puppeteer-core
//   3) AUDITORIA_EMAIL=... AUDITORIA_SENHA=... CHROME_PATH=/caminho/do/chrome node tests/auditoria/navegador.mjs [http://127.0.0.1:3100] [pasta-de-saida]
//
// Use só o usuário sintético do seed (nunca dados reais).
import { createRequire } from 'node:module';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import puppeteer from 'puppeteer-core';

const base = process.argv[2] ?? 'http://127.0.0.1:3100';
const saida = process.argv[3] ?? 'tests/auditoria/saida';
const chrome = process.env.CHROME_PATH ?? '/usr/bin/google-chrome';
// Credenciais do usuário sintético do seed (src/api/seed.ts), passadas por variável de ambiente: nada fixo neste arquivo.
const EMAIL = process.env.AUDITORIA_EMAIL;
const SENHA = process.env.AUDITORIA_SENHA;
if (!EMAIL || !SENHA) throw new Error('Defina AUDITORIA_EMAIL e AUDITORIA_SENHA com o usuário sintético do seed.');
const axeFonte = readFileSync(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
mkdirSync(saida, { recursive: true });

const PERFIS = [
  { nome: 'celular-390', largura: 390, altura: 844, movel: true },
  { nome: 'celular-320', largura: 320, altura: 640, movel: true }, // reflow (WCAG 1.4.10): 320 px equivale a 400% de zoom em 1280 px
  { nome: 'desktop-1280', largura: 1280, altura: 800, movel: false },
];

const relatorio = [];
const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ['--no-sandbox', '--disable-gpu'] });

async function auditar(page, perfil, tela) {
  await page.evaluate(axeFonte);
  const r = await page.evaluate(async () => {
    const axe = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
    });
    const doc = document.documentElement;
    const alvos = [...document.querySelectorAll('button, input:not([type=hidden]), select, a[href]')]
      .map((e) => ({ e, r: e.getBoundingClientRect() }))
      .filter(({ r }) => r.width > 0 && r.height > 0);
    const menor = alvos.reduce((m, { e, r }) => (Math.min(r.width, r.height) < m.lado ? { lado: Math.min(r.width, r.height), texto: (e.textContent || e.getAttribute('aria-label') || e.name || e.tagName).trim().slice(0, 30) } : m), { lado: 1e9, texto: '' });
    return {
      violacoes: axe.violations.map((v) => ({ id: v.id, impacto: v.impact, ajuda: v.help, elementos: v.nodes.map((n) => n.target.join(' ')).slice(0, 5) })),
      incompletos: axe.incomplete.map((v) => v.id),
      rolagemHorizontal: doc.scrollWidth > window.innerWidth + 1,
      larguraConteudo: doc.scrollWidth,
      larguraJanela: window.innerWidth,
      menorAlvo: { ...menor, lado: Math.round(menor.lado) },
    };
  });
  await page.screenshot({ path: `${saida}/${perfil.nome}-${tela}.png`, fullPage: true });
  relatorio.push({ perfil: perfil.nome, tela, ...r });
}

async function digitar(page, seletor, valor) {
  await page.$eval(seletor, (e) => { e.focus(); e.select(); }); // triplo clique não seleciona campo de senha
  await page.type(seletor, valor);
}

for (const perfil of PERFIS) {
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport({ width: perfil.largura, height: perfil.altura, deviceScaleFactor: 2, isMobile: perfil.movel, hasTouch: perfil.movel });
  page.on('dialog', (d) => d.accept());
  await page.goto(base, { waitUntil: 'networkidle0' });

  await page.waitForSelector('form h1');
  await auditar(page, perfil, '01-login');

  await digitar(page, 'input[name=email]', EMAIL);
  await digitar(page, 'input[name=senha]', 'senha-errada');
  await page.click('form button');
  await page.waitForSelector('[role=alert]');
  await auditar(page, perfil, '02-login-com-erro');

  await digitar(page, 'input[name=senha]', SENHA);
  await page.click('form button');
  await page.waitForFunction(() => document.querySelector('h1')?.textContent === 'Minhas disciplinas');
  await auditar(page, perfil, '03-painel-vazio');

  await digitar(page, 'input[name=nome]', `Cálculo ${perfil.nome}`);
  await digitar(page, 'input[name=carga]', '40');
  await page.click('form button');
  await page.waitForFunction((n) => [...document.querySelectorAll('ul.lista li')].some((li) => li.textContent.includes(n)), {}, `Cálculo ${perfil.nome}`);

  // prepara estado pela própria API (usa o cookie do navegador): pesos, notas e 8 faltas -> alerta de 80%
  await page.evaluate(async (nome) => {
    const j = (m, u, b) => fetch('/api' + u, { method: m, headers: { 'content-type': 'application/json' }, body: b && JSON.stringify(b) }).then((r) => r.json().catch(() => null));
    const d = (await j('GET', '/disciplinas')).find((x) => x.nome === nome);
    const av = await j('POST', `/disciplinas/${d.id}/avaliacoes`, { avaliacoes: [{ nome: 'P1', peso: 40 }, { nome: 'P2', peso: 60 }] });
    await j('PUT', `/avaliacoes/${av[0].id}`, { nota: 8 });
    for (let i = 1; i <= 8; i++) await j('POST', `/disciplinas/${d.id}/faltas`, { data: `2026-12-${String(i).padStart(2, '0')}` });
  }, `Cálculo ${perfil.nome}`);
  await page.reload({ waitUntil: 'networkidle0' });
  await page.waitForSelector('.alerta');
  await auditar(page, perfil, '04-painel-com-alerta');

  await page.evaluate((n) => [...document.querySelectorAll('button')].find((b) => b.textContent.includes(n)).click(), `Cálculo ${perfil.nome}`);
  await page.waitForFunction(() => document.body.textContent.includes('Média parcial'));
  await auditar(page, perfil, '05-detalhe-notas-e-faltas');

  await page.evaluate(() => [...document.querySelectorAll('button')].find((b) => b.textContent.includes('Voltar')).click());
  await page.waitForSelector('nav');
  await page.evaluate(() => [...document.querySelectorAll('nav button')].find((b) => b.textContent === 'Calendário').click());
  await page.waitForSelector('input[name=titulo]');
  await digitar(page, 'input[name=titulo]', 'Prova 1');
  await page.$eval('input[name=dataHora]', (el) => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, '2026-12-30T10:00');
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
  await page.evaluate(() => [...document.querySelectorAll('form button')].find((b) => b.textContent.includes('Criar')).click());
  await page.waitForFunction(() => document.body.textContent.includes('Prova 1'));
  await auditar(page, perfil, '06-calendario');
  await ctx.close();
}
await browser.close();

writeFileSync(`${saida}/relatorio.json`, JSON.stringify(relatorio, null, 2));
for (const r of relatorio) {
  console.log(`${r.perfil.padEnd(13)} ${r.tela.padEnd(28)} violações axe: ${String(r.violacoes.length).padStart(2)}  rolagem horizontal: ${r.rolagemHorizontal ? 'SIM' : 'não'}  menor alvo: ${r.menorAlvo.lado}px (${r.menorAlvo.texto})`);
  for (const v of r.violacoes) console.log(`   - [${v.impacto}] ${v.id}: ${v.ajuda} -> ${v.elementos.join(' | ')}`);
}
