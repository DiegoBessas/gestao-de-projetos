# Aula 8: Arquitetura de IA, equipes e releases (Parte 2)

**Disciplina:** Gestão de Projetos (Ágeis) · **Prof.:** Igor Guimarães · **FANS, 4º período**
**Atividade:** em grupo (4 integrantes) · **Resultado esperado:** dossiê técnico e *release plan* · **Entrega final:** 03/12/2026

## O enunciado

A faculdade quer viabilizar a entrega planejada na Parte 1 usando **agentes de IA no processo de engenharia**. O grupo explica como essa operação funcionaria, quem responderia por ela, como seria validada e quanto custaria construir e operar. É planejamento e simulação: não é preciso contratar APIs nem programar o produto, mas é preciso separar **medição, hipótese e comportamento apenas projetado**.

| Conceito | Como é usado |
|---|---|
| **SDD** | Especificações versionadas orientam plano, tarefas e critérios de validação |
| ***Harness engineering*** | Projeto do ambiente e do controle de execução dos agentes: contexto, ferramentas, estado, permissões, limites e feedback |
| **Múltiplas LLMs** | Modelos escolhidos por tarefa, qualidade, custo e restrições |
| ***Release plan*** | Incrementos utilizáveis, com escopo, capacidade, dependências, custos, critérios de liberação e recuperação |

Pedidos principais: pacote SDD (`constitution.md`, `spec.md`, `plan.md`, `tasks.md`); **duas visões de arquitetura** (a aplicação e a engenharia com IA); escolha de harness e modelos; equipe e capacidade; releases; orçamento com preços por milhão de tokens e sensibilidade de 50% a mais de consumo; **simulação de uma tarefa com falha**; e **replanejamento** diante de um evento escolhido pelo professor. A defesa tem 6 minutos mais 4 de perguntas, com os quatro integrantes.

O enunciado também pede um registro individual de até meia página por integrante (uma mudança no projeto, um controle do harness, uma responsabilidade humana e um custo antes esquecido). Segundo Diego, essa meia página foi **adaptada para uma prova manuscrita**, feita na última semana de provas do 4º período; por isso **não há arquivo digital desse registro** neste repositório.

## Dois grupos, duas versões

| Pasta | O que é | Integrantes |
|---|---|---|
| [`grupo-anterior-O3/`](grupo-anterior-O3/) | Dossiê, entrega parcial (R1) e planilha do **Grupo 3**, refeitos em 20/11/2026 para 3 pessoas e 120 h | 3 |
| [`grupo-final-R4/`](grupo-final-R4/) | Apresentação final (R4) do grupo para o qual o professor transferiu Diego; projeto com repositório próprio e execução real com agentes | 4 |

## Grupo anterior (O3)

Arquivos em [`grupo-anterior-O3/`](grupo-anterior-O3/):

| Arquivo | O que é |
|---|---|
| `Dossie_Parte2_Arquitetura_IA_Grupo3.pdf` | Dossiê completo (12 páginas), em oito seções: pré-game e decisões, especificação SDD, arquitetura, harness e modelos, time e capacidade, *release plan* (R0, R1 e R2), orçamento, evidências e mudança |
| `Entrega_R1_Parte2_Grupo3.pdf` | Versão R1 (7 páginas), entrega parcial para avaliação preliminar, com as seções 1 a 4 |
| `Planilha_Parte2_Orcamento_Release.xlsx` | Planilha editável com 12 abas: premissas, tarefas, horas por papel e por pessoa, tokens de IA, infraestrutura, orçamento, sensibilidade, replanejamento, casos de teste e requisitos |

**Decisões do dossiê:** mesmo recorte da Parte 1 (cadastro e login, notas e médias, agenda com alertas; requisitos R01 a R08 e cinco requisitos não funcionais); ajuste de escopo (o app em lojas, o push nativo e o armazenamento de arquivos saem, ficando um aplicativo web responsivo); harness de código aberto (Deep Agents) estendido com guarda de orçamento, checkpoint e aprovação humana; três modelos (Claude Opus 5.5 para planejar, Claude Sonnet 5.5 para executar e Gemini 3.5 Flash para revisar e como alternativa em falhas); só dados sintéticos; três integrantes acumulando os quatro papéis do enunciado.

**Números do dossiê, conferidos na planilha:**

| Item | Valor |
|---|---|
| Horas humanas planejadas | 109 h de 120 h (folga de 11 h) |
| Pessoas | R$ 13.440,00 |
| IA na engenharia (tokens) | R$ 1.057,30 |
| Infraestrutura de construção | R$ 388,45 |
| Subtotal de construção | R$ 14.885,75 |
| Reserva de 10% (mostrada à parte) | R$ 1.488,58 |
| Construção com reserva | R$ 16.374,33 |
| Operação mensal (sem IA no produto) | R$ 1.174,25 |
| Construção com reserva + 3 meses de operação | R$ 19.897,07 |
| Efeito de 50% a mais de tokens | + R$ 654,93 |
| Replanejamento (Sonnet 5.5 indisponível por 48 h, no início da semana 3) | + 5 h; construção com reserva sobe para R$ 17.097,06 |

**Conferência:** a planilha foi gerada por script e não traz valores calculados guardados. Ao recalculá-la no LibreOffice, todos os totais acima batem com o PDF, os 13 requisitos (R01 a R08 e RNF1 a RNF5) têm tarefa e nenhuma célula tem erro de fórmula. Ao abrir a planilha, o Excel calcula sozinho; alguns visualizadores rápidos mostram as células vazias.

## Grupo final (R4)

O README de [`grupo-final-R4/`](grupo-final-R4/) resume a apresentação, o repositório do grupo, a execução real com agentes (9 tarefas, 46 testes e 10 *pull requests*) e o papel de Diego (qualidade: testes e acessibilidade). A subpasta [`contribuicao-qualidade/`](grupo-final-R4/contribuicao-qualidade/) guarda os testes de aceitação e a auditoria de acessibilidade que Diego preparou depois, como proposta ao grupo.

## Arquivos

- [`material/FANS - Aula 8 - Arquitetura de IA, Equipes e Realeses.pdf`](material/FANS%20-%20Aula%208%20-%20Arquitetura%20de%20IA%2C%20Equipes%20e%20Realeses.pdf): enunciado do professor (9 páginas). O nome do arquivo está como o professor o enviou (com "Realeses").
- `grupo-anterior-O3/`: dossiê, R1 e planilha do Grupo 3.
- `grupo-final-R4/`: apresentação final, README com o resumo do projeto e a contribuição de qualidade (testes e auditoria).
