# tests/acceptance: testes de aceite, V4 e acessibilidade

Pasta **humana** (AGENTS.md, regra 4): agentes só leem. Os testes foram escritos a partir da tabela de critérios de aceite da
`specs/spec.md` (seção 4) e do plano de verificação `docs/06`, e **não a partir do código**.
Falam com a API só por HTTP (caixa-preta), com o relógio e o e-mail controlados, e com o app React real no jsdom.

**Autoria:** papel de qualidade (testes de aceite e acessibilidade), com apoio de IA na redação, revisados e executados.

## Como rodar

```bash
npm ci
npm test                   # unitários + aceite
npm run coverage           # o mesmo, com cobertura (limiar de 80% do CI)
node --test tests/acceptance/v4-autorizacao.test.ts   # um arquivo só
```

Os testes de interface usam o build do Vite (`dist/web`). O CI já roda `npm run build` antes; localmente o teste refaz o build se faltar ou estiver velho.

## Mapa: critério → teste

| Arquivo | Cobre |
|---|---|
| [`ca-00-acesso.test.ts`](ca-00-acesso.test.ts) | CA-00a, CA-00b, CA-00c; bloqueio após 5 tentativas (R00) |
| [`ca-f1-notas.test.ts`](ca-f1-notas.test.ts) | CA-01a, CA-01b, CA-01c (provisório, P1), CA-02a, CA-03a, CA-03b, CA-10a; "aprovado com qualquer nota" (P5) |
| [`ca-f2-calendario.test.ts`](ca-f2-calendario.test.ts) | CA-04a, CA-05a, CA-06a, CA-06b, CA-06c; data passada (R04); editar recalcula (R06) |
| [`ca-f3-faltas.test.ts`](ca-f3-faltas.test.ts) | CA-07a, CA-07b, CA-08a, CA-09a; alerta some abaixo de 80%; carga horária inválida |
| [`v4-autorizacao.test.ts`](v4-autorizacao.test.ts) | **V4**: A × B em todas as rotas (GET/PUT/DELETE/POST), listagens, "adoção" de ids, ids malformados, 401 sem sessão, cookie |
| [`acessibilidade.test.ts`](acessibilidade.test.ts) | Fluxos F1, F2 e F3 **pela tela**, axe-core (WCAG 2.2 A/AA) em cada tela, contraste, zoom/reflow, CA-00a/00b/03a/03b/07b/09a na interface |
| [`suporte.ts`](suporte.ts), [`web.ts`](web.ts) | Ambiente (API real + PGlite em memória + relógio) e abertura do app no jsdom |

Os **19 critérios CA-xx** da spec têm ao menos um teste de aceite. O V4 tem uma **guarda**: se alguém criar uma rota nova em `src/api/*.ts` sem incluí-la
na varredura, o teste falha ("rota nova sem teste V4").

> Os testes de aceite ficam **separados** dos unitários do Executor de propósito: `suporte.ts` repete o ambiente de `tests/unit/helpers.ts`
> para que o aceite não dependa de arquivo que um agente pode editar.

## Resultado desta rodada (Node 22.23; o projeto pede 24 no CI)

| | |
|---|---|
| Testes | 116 (46 unitários + 70 de aceite): **113 passam, 0 falham, 3 `todo`** |
| Cobertura de linhas (`src/**`) | 99,74% (era 99,48%); ramos 97,55%; funções 100% |
| Lint (`tsc --noEmit`) | sem erros |
| Axe-core no jsdom | 0 violações em todas as telas e estados dos fluxos F1, F2 e F3 |
| Axe-core em **Chrome real** (celular 390 px, 320 px e desktop 1280 px, 18 capturas) | 0 violações, inclusive contraste; sem rolagem horizontal; menor alvo de toque 35 px |

## Achados

### Corrigidos nesta mudança (o teste falhava no código original)

| # | Achado | Gravidade | Correção |
|---|---|---|---|
| 1 | `GET /api/disciplinas/2147483648` (e qualquer id acima do `INT` do PostgreSQL) respondia **500**; o V4 pede 404 | Média | `idDaUrl` devolve 404 acima de `INT_MAX` (`src/api/util.ts`) |
| 2 | Campos numéricos acima do `INT` (`cargaHoraria`, `horasPorFalta`) respondiam **500** em vez de 400 | Média | `inteiroPositivo` recusa acima de `INT_MAX` |
| 3 | URL com `%` mal formado (ex.: `/api/disciplinas/%`) respondia **500** (`URIError`) | Baixa | `src/api/app.ts` trata `URIError` como 400 |
| 4 | Tela do **Calendário** sem `<h1>` (axe `page-has-heading-one`, só aparece no Chrome real) | Baixa | `<h1>Calendário</h1>` em `src/web/App.tsx` |

### Abertos (marcados como `todo`: aparecem no relatório e não quebram o CI)

| # | Achado | Referência | Teste |
|---|---|---|---|
| 5 | A API **não registra em log** a tentativa de acessar recurso de outro usuário | V4 pede "tentativa em log" | `v4-autorizacao.test.ts` |
| 6 | Ao expirar a sessão o app volta ao login **sem dizer o motivo** | R00 passo 4, WCAG 3.3.1 / 4.1.3 | `acessibilidade.test.ts` |
| 7 | Borda dos campos (`#c8ccd4` sobre branco) tem contraste **1,6:1**; WCAG 1.4.11 pede 3:1 | RNF-03 | `acessibilidade.test.ts` |

### Observações (sem teste)

- Em troca de aba e carregamento de listas, `api()` lança erro sem tratamento quando a sessão expirou (rejeição não tratada de promessa). Funciona, mas gera erro no console.
- O histórico de pesos (R10) é gravado, porém **não há rota nem tela** para o estudante vê-lo; o CA-10a só pôde ser conferido na tabela.
- Vários botões "Remover" e "Editar" se repetem sem contexto para leitor de tela (falta `aria-label` com o item). O axe não reprova, mas é melhoria.
- Alvos de toque de 35 px cumprem o WCAG 2.2 AA (mínimo 24 px) e ficam abaixo dos 44 px recomendados.
- **Não verificado:** leitor de tela real (NVDA/VoiceOver), navegação só por teclado em todo o fluxo, RNF-01 (desempenho, p95 ≤ 2 s) e a regra de arredondamento (P1) e o limite de faltas (P2), que dependem da coordenação.

## Auditoria com navegador real (opcional, fora do CI)

[`../auditoria/navegador.mjs`](../auditoria/navegador.mjs) abre o app no Chrome nos três tamanhos de tela, passa o axe-core (com contraste), mede rolagem
horizontal e tamanho dos alvos, e salva capturas. Instruções no cabeçalho do arquivo. Capturas desta rodada em
[`../auditoria/evidencias/`](../auditoria/evidencias/). Usa só o usuário sintético do seed, passado por variável de ambiente (`AUDITORIA_EMAIL` e `AUDITORIA_SENHA`).

## Mudanças fora desta pasta

| Arquivo | Mudança |
|---|---|
| `package.json`, `package-lock.json` | `devDependencies`: `jsdom`, `axe-core`, `@types/jsdom` |
| `src/api/util.ts` | `INT_MAX` e limite nos validadores de id e de inteiro (achados 1 e 2) |
| `src/api/app.ts` | `URIError` → 400 (achado 3) |
| `src/web/App.tsx` | `<h1>` no calendário (achado 4) |
