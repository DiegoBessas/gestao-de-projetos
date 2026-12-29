# Aula 4: Trabalho prático, Parte 1 (Sprint 0)

**Disciplina:** Gestão de Projetos (Ágeis) · **Prof.:** Igor Guimarães (Product Owner) · **FANS, 4º período**
**Atividade:** em grupo · **Grupo:** 3 (O3), com três integrantes, entre eles Diego

## O enunciado

O trabalho prático pede que o grupo aplique um **processo ágil** a um produto pré-definido, a **Plataforma de Apoio ao Estudante Universitário**, sem escrever software. O professor é o *Product Owner* e os alunos são a equipe de desenvolvimento.

| Parte | O que pede | Entregável |
|---|---|---|
| **1: Sprint 0** | Backlog inicial com **10 itens ou mais**; priorização pelo PO; *Sprint Planning* com **até 5 itens**, justificados por valor, esforço e impacto | 2 a 3 páginas |
| **2: Desenvolvimento ágil** | Simulação de **2 sprints**, *Daily Scrum* fictício, *Sprint Review*, *Retrospective* e quadro Kanban (Trello, Jira, ClickUp, Miro ou planilha) | 5 a 8 páginas e apresentação de 5 a 10 minutos |

Critérios: Parte 1 vale 30%, Parte 2 vale 40%, reflexão (retrospectiva) 20% e apresentação 10%. O briefing traz 10 funcionalidades iniciais (cadastro e login, agenda, notas e médias, repositório de materiais, fórum, integração com calendários, lembretes, dicas, ranking e canal com professores), com esforço e valor sugeridos.

> **Situação desta atividade:** a Parte 2 descrita no enunciado acima acabou não sendo cobrada. O professor a substituiu pela atividade de orçamento (Aula 7), então a entrega da Parte 1 é a versão final da Aula 4.

## A entrega do grupo (Parte 1)

Pasta [`entrega-do-grupo/`](entrega-do-grupo/), com o README do próprio grupo, a apresentação em PDF, a planilha de backlog e as evidências. A apresentação editável está em [`apresentacao-editavel/`](apresentacao-editavel/).

| Item | O que o grupo definiu |
|---|---|
| **Backlog** | 16 itens: 10 do briefing e 6 propostos pelo grupo (PB-06, PB-12, PB-13, PB-14, PB-15 e PB-16), cada um com valor, esforço, pontos e justificativa |
| **Plano** | 6 sprints de 2 semanas, com 3, 4, 4, 4, 3 e 3 pontos (21 no total) e 160 h por sprint, mais 60 h de UX/UI nas sprints 1 a 4 |
| **Fora do escopo** | PB-06 (mural), PB-08 (integração com calendários), PB-11 (ranking) e PB-12 (painel da coordenação), somando 9 pontos |
| **Ordem de corte** | PB-15, PB-14, PB-10 e PB-16 |
| **Restrições** | 3 meses, R$ 200.000, custo e prazo fixos, escopo como variável de ajuste |
| **Equipe simulada** | 7 profissionais (Tech Lead, front-end, full stack, Scrum Master, UX/UI, QA e DevOps), separados dos integrantes reais, por orientação do professor |
| **Orçamento** | R$ 180.000 de equipe e custos, mais reserva de risco de R$ 20.000 (10%) |
| **Tecnologias planejadas** | Python e FastAPI, React com TypeScript, app em Capacitor (sem PWA), PostgreSQL, armazenamento R2 ou S3, alertas com Firebase e Celery/Redis, Docker, GitHub Actions e Render |
| **Kanban** | Planilha com tarefas, responsável e horas por sprint; lista de cartões para importar no Trello |

## Observações sobre o material

Verificação das contas e do conteúdo dos arquivos. Nada foi alterado: a entrega está como o grupo a produziu.

| Item | Situação |
|---|---|
| Orçamento de R$ 200.000 | **Confere:** 48.000 + 33.000 + 33.000 + 18.000 + 16.000 + 14.000 + 12.000 + 6.000 + 20.000; a reserva é 10% do total |
| Pontos e horas | **Conferem:** 3 + 4 + 4 + 4 + 3 + 3 = 21 pontos mais 9 fora do escopo; as tarefas somam 1.200 h (6 × 160 h mais 4 × 60 h de UX/UI) |
| **Número de tarefas** | **Divergência:** a planilha, o `Evolucao_do_trabalho.md` e o PDF falam em **48 tarefas**, mas a tabela "Tarefas por sprint" tem **46 linhas** (8, 8, 8, 8, 7 e 7 por sprint, como no quadro). As horas fecham com as 46 |
| Tabela de responsáveis | No `README.md` do grupo, a coluna dos responsáveis por atividade ficou como `[preencher]`, e o item 7 das correções ("Acrescentem aqui outras correções...") ficou como lembrete |
| Prints do Trello | O arquivo `ADICIONAR_PRINTS_DO_TRELLO_AQUI.txt` é uma instrução que ficou pendente: o quadro foi entregue em planilha (abas "Kanban do projeto" e "Kanban das atividades") e em PDF |
| PDFs repetidos | `Backlog_do_projeto.pdf` e `Quadro_Kanban_planilha.pdf` são idênticos (a mesma planilha exportada) |
| Parte 2 do enunciado | A simulação das sprints (*Daily*, *Review*, *Retrospective*) **não** faz parte deste pacote, e o próprio `Evolucao_do_trabalho.md` a lista como pendente. Segundo Diego, **esta é a versão final da Aula 4**: o professor mudou de ideia e colocou no lugar da Parte 2 a atividade de orçamento, que é a [Aula 7](../aula-07-do-backlog-ao-orcamento/README.md) |

## Arquivos

```
aula-04-trabalho-pratico-parte-1/
├── material/FANS - Aula 4 - Trabalho Prático – Gestão de Projetos Ágeis.pdf   enunciado do professor (5 páginas)
├── entrega-do-grupo/
│   ├── README.md
│   ├── 01_Apresentacao/    apresentação da Parte 1 (PDF, 9 páginas)
│   └── 02_Evidencias/      backlog (xlsx e PDF), quadro Kanban, prints e evolução do trabalho
└── apresentacao-editavel/Plataforma_de_Apoio_ao_Estudante_-_Planejamento_do_Projeto.pptx
```

O pacote original também trazia um `.zip` com a mesma pasta (24 arquivos idênticos). Ele não foi repetido aqui.
