# Aula 8, grupo final (R4): da spec ao sistema com agentes de IA

**Disciplina:** Gestão de Projetos (Ágeis) · **FANS, 4º período** · **Entrega:** apresentação de 03/12/2026
**Grupo:** quatro integrantes (produto, harness, engenharia e qualidade). **Papel de Diego:** qualidade, ou seja, testes de aceite e acessibilidade; apresentou os slides 9 a 12 (revisão, demonstração, verificação e *release plan*).

Depois de trabalhar com o Grupo 3 (veja [`../grupo-anterior-O3/`](../grupo-anterior-O3/)), Diego foi transferido pelo professor para este grupo. O trabalho é uma versão diferente da Plataforma de Apoio ao Estudante e foi levado além do planejamento: agentes de IA construíram parte do sistema numa **execução real** em 02 e 03/12/2026.

## Repositório do grupo

**https://github.com/augustodbatista/plataforma-estudantil**: pertence a um colega do grupo. As notas do último slide o descrevem como **privado**; se o link abrir "404", é por isso. O código não foi copiado para este repositório.

## O projeto

| Item | Resumo |
|---|---|
| **Recorte** | F1 notas e média ponderada (pesos que somam 100%, nota ausente e simulador "quanto preciso tirar na prova 2?"); F2 calendário de prazos com lembrete por e-mail 48 h e 24 h antes, sem envio duplicado; F3 controle de faltas com alerta de limite |
| **Stack** | Aplicação web responsiva (React), API REST em Node e TypeScript, PostgreSQL e e-mail transacional, usando só dados sintéticos |
| **Pacote SDD** | `constitution.md`, `spec.md` (regras R00 a R10 com critérios de aceite CA-xx), `plan.md` e `tasks.md` (T01 a T20), mais três ADRs, documentos de arquitetura, harness, equipe, orçamento, verificação e riscos |
| **Equipe híbrida** | Quatro humanos decidem (produto, harness, engenharia e qualidade); quatro papéis de apoio: **Orquestrador** (código determinístico), **Planejador** (agente Opus), **Executor** (agente Sonnet) e **Revisor** (agente Haiku). Regra central: nenhum agente aprova; merge, aceite e *release* são sempre de um humano |
| **Limites do Executor** | 3 tentativas, 20 minutos por tentativa e US$ 3,00 por tarefa; se a spec não cobre o caso, o agente **para e escala** em vez de inventar |
| **Release plan** | R0 base técnica (T01 a T05, 30 h, R$ 4.040), R1 piloto da F1 (T06 a T12, 30 h, R$ 4.040) e R2 recorte completo (T13 a T20, 60 h, R$ 8.120); custo de construção conhecido de R$ 17.820, com 10% de reserva |

## O que aconteceu na execução real

| Medida | Resultado informado no slide 7 |
|---|---|
| Tarefas de agente entregues | 9 (T05 a T09 e T13 a T16) |
| Tentativas por tarefa | 1 a 3; nenhuma estourou o limite |
| Testes | 46, todos passando |
| Cobertura de linhas | 99,5% (limiar de liberação: 80%) |
| Dúvidas de regra escaladas | 8 |
| *Pull requests* | 10, todas mescladas por um humano |
| CI no GitHub Actions | Verde em 2 min 28 s (lint, build, testes, cobertura e rastreabilidade V8) |

**Lições registradas pelo grupo (slide 13):** a execução inteira rodou no modelo Opus, e não no Sonnet previsto, então o custo real não é comparável ao orçado; as 10 PRs foram mescladas sem a revisão prevista; apagar a branch no merge fechou a PR empilhada seguinte; e as quebras de linha CRLF e LF entre Windows e Linux causaram diffs inteiros, resolvidas com `.gitattributes`.

**Pendências, por papel (slide 14):** produto decide as questões abertas e valida os critérios de aceite; harness revisa as PRs mescladas e mede o custo por chamada; **qualidade (Diego): testes de aceite V4 em todas as rotas (um usuário nunca vê dado de outro) e verificação em celular e de acessibilidade.**

## Verificação independente

A cópia do repositório que acompanhava o material (estado de 03/12/2026) foi instalada e testada numa cópia temporária, com Node 22 (o projeto pede Node 24 ou superior):

| Verificação | Resultado |
|---|---|
| `npm ci` | 116 pacotes instalados |
| `npm test` | **46 de 46 testes passando** |
| `npm run coverage` | **99,48% das linhas** (o slide diz 99,5%) |
| `npm run lint` (`tsc --noEmit`) | Sem erros |

Os números do slide 7 conferem. Nessa cópia ainda não existia a pasta `tests/acceptance/`, o que combina com a pendência V4 acima. Essa lacuna é o que a seção seguinte trata.

## Contribuição de qualidade (feita depois da apresentação)

Para fechar a pendência de qualidade, Diego preparou, com apoio de IA, testes de aceitação dos 19 critérios (CA-00a a CA-10a), o varrimento de autorização V4 em todas as rotas e a verificação de acessibilidade: **70 testes novos; na suíte completa, 113 passam, 0 falham e 3 ficam como pendências marcadas; cobertura de linhas de 99,74%**. Os testes encontraram 3 erros 500 que deveriam ser 400/404 e um título ausente na tela do Calendário (corrigidos na proposta), além de 3 pontos em aberto. O pacote está em [`contribuicao-qualidade/`](contribuicao-qualidade/) e **é uma proposta para revisão do grupo**, ainda não integrada ao repositório deles.

## Arquivo

- [`Plataforma de Apoio ao Estudante - apresentacao final atualizada.pptx`](Plataforma%20de%20Apoio%20ao%20Estudante%20-%20apresentacao%20final%20atualizada.pptx): 15 slides com notas do apresentador. A capa lista os nomes dos quatro integrantes e o slide de demonstração mostra um usuário e uma senha **sintéticos** (com domínio de teste reservado), usados só no ambiente de demonstração.
- [`contribuicao-qualidade/`](contribuicao-qualidade/): testes de aceitação, auditoria de acessibilidade e relatório (proposta ao grupo, feita com apoio de IA).
