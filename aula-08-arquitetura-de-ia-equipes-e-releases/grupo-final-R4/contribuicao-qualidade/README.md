# Contribuição de qualidade ao projeto do grupo (Aula 8)

**Autor:** Diego, no papel de **qualidade** do grupo · **Data:** 29/12/2026
**Projeto:** Plataforma de Apoio ao Estudante, repositório privado do grupo (veja o [README da pasta pai](../README.md)).

A pendência de qualidade registrada no slide 14 era: *testes de aceite V4 em todas as rotas (um usuário nunca vê dado de outro) e verificação em celular e de acessibilidade*. Esta pasta guarda o que foi feito para fechá-la.

> **Transparência:** o trabalho foi feito com **apoio de IA** (Claude). O `AGENTS.md` do projeto diz que `tests/acceptance/` deve ter autoria humana; por isso a proposta ao grupo pede que um humano revise e assuma a autoria dos testes antes de aprovar. Os testes foram executados de verdade, mas **fora do repositório do grupo**: rodei sobre a cópia do projeto que acompanhava o material (estado de 03/12/2026).

## Resultado

| Verificação | Resultado |
|---|---|
| Testes de aceitação novos | **70** (CA-00a a CA-10a, V4 e acessibilidade) |
| Suíte completa (46 unitários + 70 de aceitação), Node 22 | **113 passam, 0 falham, 3 `todo`** |
| Cobertura de linhas | **99,74 %** (antes: 99,48 %); ramos 97,55 %; funções 100 % |
| `npm run lint` (`tsc --noEmit`) | Sem erros |
| Auditoria em Chrome real (390, 320 e 1280 px) | 18 telas, **0 violações axe** (inclui contraste), sem rolagem horizontal, menor alvo de toque 35 px |

Método: testes de caixa-preta por HTTP contra a API real (relógio e e-mail controlados), o *bundle* de produção do front executado em jsdom com axe-core, contraste calculado pelas regras da WCAG e uma auditoria opcional em Chrome real. O teste de V4 inclui uma **trava de deriva**: se alguém criar uma rota nova e não a incluir no varrimento, o teste falha.

## O que foi encontrado

**Corrigido** (4 mudanças pequenas, descritas em [`alteracoes-em-src.diff`](alteracoes-em-src.diff)):

1. IDs acima do maior inteiro de 32 bits geravam **500**; agora respondem 404.
2. Inteiros enormes em campos numéricos geravam **500**; agora respondem 400.
3. Um `%` malformado no endereço gerava **500**; agora responde 400.
4. A aba *Calendário* não tinha título `<h1>`; agora tem.

**Em aberto** (marcados como `todo` nos testes, para o grupo decidir):

5. Tentativas de acessar dados de outro usuário **não ficam registradas em log** (previsto em V4 no `docs/06`).
6. Ao expirar a sessão, o app volta ao login **sem dizer o motivo**.
7. A borda dos campos de formulário tem contraste ≈ **1,6:1** (a WCAG 1.4.11 pede 3:1).

**Não verificado:** leitor de tela real, fluxo completo só com teclado, desempenho (RNF-01) e as regras P1/P2. O detalhamento está em [`tests/acceptance/README.md`](tests/acceptance/README.md).

## Conteúdo

| Caminho | O que é |
|---|---|
| [`tests/acceptance/`](tests/acceptance/) | Testes de aceitação, apoio (`suporte.ts`, `web.ts`) e README com o mapa critério → teste |
| [`tests/auditoria/`](tests/auditoria/) | Script de auditoria em Chrome real e evidências (capturas em 390 px e `relatorio.json`) |
| [`alteracoes-em-src.diff`](alteracoes-em-src.diff) | As 3 alterações em `src/` (diferença exata) |

**Não incluídos:** o código-fonte do grupo, `package.json` e `package-lock.json` (a única mudança neles foi acrescentar `jsdom`, `@types/jsdom` e `axe-core` como dependências de desenvolvimento). Os arquivos desta pasta **não rodam sozinhos**: dependem do repositório do grupo. Também não há credenciais: a auditoria em Chrome lê o usuário de variáveis de ambiente.

## Situação da proposta

**Pull request aberto por Diego em 29/12/2026:** https://github.com/augustodbatista/plataforma-estudantil/pull/11 (o repositório é privado; o link só abre para quem tem acesso).

A base é a versão do `spec.md` com hash SHA-256 `182847eb6103c4928472e050ba3299e72d2105faf62faeedf25aa7f5ceb98460`. Até o grupo revisar e aprovar, **não se deve afirmar que a contribuição está integrada ao projeto**; este README será atualizado quando houver decisão.
