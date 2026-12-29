// Abre o app React REAL (o bundle de produção gerado pelo Vite) no jsdom, ligado à API real em memória.
// Serve para o teste de aceite da interface e de acessibilidade, sem precisar instalar navegador no CI.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { JSDOM } from 'jsdom';
import type { Ambiente } from './suporte.ts';

const requisitar = createRequire(import.meta.url);
const DIST = 'dist/web';

/** Garante um build atualizado: o CI roda `npm run build` antes dos testes; localmente, refaz se faltar ou estiver velho. */
export function garantirBuild() {
  const indice = join(DIST, 'index.html');
  const maisNovoFonte = Math.max(...readdirSync('src/web').map((f) => statSync(join('src/web', f)).mtimeMs));
  if (!existsSync(indice) || statSync(indice).mtimeMs < maisNovoFonte) {
    execFileSync('npm', ['run', 'build'], { stdio: 'pipe', shell: process.platform === 'win32' });
  }
}

export type Pagina = Awaited<ReturnType<typeof abrirApp>>;

export async function abrirApp(amb: Ambiente) {
  garantirBuild();
  const html = readFileSync(join(DIST, 'index.html'), 'utf8');
  const caminhoJs = /<script[^>]*src="([^"]+)"/.exec(html)![1];
  const caminhoCss = /<link[^>]*href="([^"]+\.css)"/.exec(html)![1];
  const css = readFileSync(join(DIST, caminhoCss), 'utf8');
  const pagina = html.replace(/<script[\s\S]*?<\/script>/, '').replace(/<link[^>]*stylesheet[^>]*>/, `<style>${css}</style>`);

  const dom = new JSDOM(pagina, { url: 'http://app.test/', runScripts: 'outside-only', pretendToBeVisual: true });
  const w = dom.window as unknown as Window & typeof globalThis & Record<string, any>;

  // fetch do navegador -> API real. Guarda o cookie de sessão como o navegador faria (HttpOnly: a página nunca o enxerga).
  let cookie = '';
  w.fetch = (async (entrada: string, init: RequestInit = {}) => {
    const r = await fetch(amb.origem + String(entrada), { ...init, headers: { ...(init.headers as object), cookie } });
    const novo = r.headers.get('set-cookie')?.split(';')[0];
    if (novo !== undefined) cookie = novo.endsWith('=') ? '' : novo;
    return r;
  }) as typeof fetch;

  const confirmacoes: string[] = [];
  let respostaConfirm = true;
  w.confirm = (msg?: string) => (confirmacoes.push(String(msg)), respostaConfirm);

  w.eval(readFileSync(join(DIST, caminhoJs), 'utf8'));

  const doc = w.document;
  const $ = <T extends Element = HTMLElement>(sel: string) => doc.querySelector<T>(sel);
  const $$ = <T extends Element = HTMLElement>(sel: string) => [...doc.querySelectorAll<T>(sel)];
  const texto = () => doc.body.textContent?.replace(/\s+/g, ' ').trim() ?? '';

  async function esperar<T>(condicao: () => T | null | undefined | false, descricao: string, ms = 4000): Promise<T> {
    const fim = Date.now() + ms;
    for (;;) {
      const v = condicao();
      if (v) return v;
      if (Date.now() > fim) throw new Error(`Tempo esgotado esperando: ${descricao}\nTela atual: ${texto().slice(0, 400)}`);
      await new Promise((r) => setTimeout(r, 15));
    }
  }

  /** Botão ou link pelo texto visível (ou aria-label). */
  const botao = (rotulo: string | RegExp) =>
    $$<HTMLButtonElement>('button').find((b) => {
      const nome = (b.getAttribute('aria-label') ?? b.textContent ?? '').trim();
      return typeof rotulo === 'string' ? nome === rotulo : rotulo.test(nome);
    });

  /** Campo pelo rótulo (label envolvendo o input, ou aria-label), como um leitor de tela o encontraria. */
  function campo(rotulo: string | RegExp, dentro: ParentNode = doc) {
    const casa = (t: string) => (typeof rotulo === 'string' ? t.trim() === rotulo : rotulo.test(t.trim()));
    for (const l of [...dentro.querySelectorAll('label')]) {
      const el = l.querySelector<HTMLInputElement | HTMLSelectElement>('input, select');
      const nome = [...l.childNodes].filter((n) => n !== el).map((n) => n.textContent).join('');
      if (el && casa(nome)) return el;
    }
    return [...dentro.querySelectorAll<HTMLInputElement>('[aria-label]')].find((e) => casa(e.getAttribute('aria-label')!));
  }

  /** Digita num campo controlado pelo React (usa o setter nativo e dispara o evento "input"). */
  function digitar(el: HTMLInputElement | HTMLSelectElement | undefined | null, valor: string) {
    if (!el) throw new Error('campo não encontrado');
    const proto = el instanceof w.HTMLSelectElement ? w.HTMLSelectElement.prototype : w.HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value')!.set!.call(el, valor);
    el.dispatchEvent(new w.Event('input', { bubbles: true }));
    el.dispatchEvent(new w.Event('change', { bubbles: true }));
  }

  const enviar = (form: HTMLFormElement | null | undefined) => {
    if (!form) throw new Error('formulário não encontrado');
    form.requestSubmit();
  };
  const sair = (campoEl: HTMLElement | undefined | null) => campoEl?.dispatchEvent(new w.FocusEvent('focusout', { bubbles: true }));

  // axe-core roda dentro da página, como no navegador
  w.eval(readFileSync(requisitar.resolve('axe-core/axe.min.js'), 'utf8'));
  async function axe(regrasDesligadas: string[] = ['color-contrast']) {
    const rules = Object.fromEntries(regrasDesligadas.map((r) => [r, { enabled: false }]));
    const r = await w.axe.run(doc, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] },
      rules,
    });
    // JSON.parse(JSON.stringify()) traz o resultado para o mundo do Node (arrays do jsdom têm outro protótipo e quebram deepEqual)
    return JSON.parse(JSON.stringify(r.violations)) as { id: string; impact: string; help: string; nodes: { html: string; target: string[] }[] }[];
  }

  return {
    w, doc, $, $$, texto, esperar, botao, campo, digitar, enviar, sair, axe, confirmacoes,
    definirConfirm: (v: boolean) => (respostaConfirm = v),
    fechar: () => w.close(),
  };
}
