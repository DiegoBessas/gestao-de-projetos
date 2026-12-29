# Gestão de Projetos (Ágeis): FANS, 4º período

Repositório de estudos da disciplina **Gestão de Projetos (Ágeis)** do curso de **Engenharia de Software** da **FANS (Faculdade de Nova Serrana, MG)**. Reúne os slides do professor, o enunciado de cada atividade e os trabalhos em grupo sobre um mesmo produto fictício, a **Plataforma de Apoio ao Estudante Universitário**, planejado e simulado, **sem desenvolvimento de software** nas Aulas 4 e 7.

| | |
|---|---|
| **Disciplina** | Gestão de Projetos (Ágeis) |
| **Curso / instituição** | Engenharia de Software · FANS, Nova Serrana (MG) |
| **Período** | 4º período, 2º semestre de 2026 |
| **Professor** | Igor Guimarães (papel de Product Owner nos trabalhos) |
| **Aluno** | Diego |

## O que a disciplina trabalha

A disciplina começa pelo porquê dos métodos ágeis (crítica ao modelo em cascata, desenvolvimento iterativo e incremental, Lean, Teoria das Restrições, PDCA) e pratica o Scrum com dinâmicas em sala. Depois passa para um projeto contínuo, em que a mesma plataforma é planejada em três etapas:

| Etapa | Aula | O que o grupo entrega |
|---|---|---|
| **Parte 1: Sprint 0** | 4 | Backlog inicial, priorização, divisão em sprints, equipe simulada, orçamento e quadro Kanban |
| **SDD e custos** | 7 | Especificação de 3 funcionalidades (requisitos, critérios de aceite), plano técnico, tarefas com horas, orçamento e análise de uma mudança de requisito |
| **Parte 2: IA na engenharia** | 8 | Dossiê de arquitetura com agentes de IA (harness, múltiplos modelos), time, release plan, orçamento e replanejamento |

## Mapa do repositório

| Pasta | Tema | O que tem |
|---|---|---|
| [`aula-01-introducao-e-scrum-game/`](aula-01-introducao-e-scrum-game/) | Apresentação da disciplina, Scrum 59' Game, crítica ao cascata | Slides |
| [`aula-02-arquitetura-de-sistemas/`](aula-02-arquitetura-de-sistemas/) | RUP, desenvolvimento iterativo e incremental, Fábrica de Software, CAS | Slides |
| [`aula-03-arquitetura-de-sistemas-parte-2/`](aula-03-arquitetura-de-sistemas-parte-2/) | Software × engenharia civil, Toyota, Lean, TOC, SMART, PDCA | Slides |
| [`aula-04-trabalho-pratico-parte-1/`](aula-04-trabalho-pratico-parte-1/) | Trabalho prático, Parte 1 (Sprint 0) | Enunciado, entrega do grupo (backlog, Kanban, apresentação) |
| [`aula-05-estudo-dirigido-scrum-e-ia/`](aula-05-estudo-dirigido-scrum-e-ia/) | Estudo dirigido "Do Scrum à IA" (manuscrito, individual) | Enunciado e respostas-modelo de estudo (feitas depois, com apoio de IA); a folha original ficou com o professor |
| [`aula-06-feedback-do-professor/`](aula-06-feedback-do-professor/) | Feedback unificado das Partes 1 e 2 | Só um README (o documento tem notas de toda a turma) |
| [`aula-07-do-backlog-ao-orcamento/`](aula-07-do-backlog-ao-orcamento/) | SDD e custos | Enunciado e trabalho do grupo (PDF) |
| [`aula-08-arquitetura-de-ia-equipes-e-releases/`](aula-08-arquitetura-de-ia-equipes-e-releases/) | Arquitetura de IA, equipes e releases | Enunciado, dossiê e planilha do grupo anterior, apresentação do grupo final e contribuição de qualidade (testes e auditoria) |

Cada pasta tem um `README.md` com o contexto, o resumo do conteúdo e as observações sobre o material.

## Os grupos

Os trabalhos das Aulas 4, 7 e da primeira versão da Aula 8 foram feitos pelo **Grupo 3 (O3), com três integrantes**. Para a entrega final da Aula 8, o professor transferiu Diego para outro grupo, de **quatro integrantes**, que desenvolveu uma versão diferente da mesma plataforma, com repositório próprio no GitHub. Por isso a Aula 8 tem duas subpastas: [`grupo-anterior-O3/`](aula-08-arquitetura-de-ia-equipes-e-releases/grupo-anterior-O3/) e [`grupo-final-R4/`](aula-08-arquitetura-de-ia-equipes-e-releases/grupo-final-R4/).

Os documentos dos grupos trazem os nomes dos integrantes, como foram entregues ao professor. Nos READMEs deste repositório os colegas não são nomeados.

## O que ficou de fora, e por quê

- **Feedback unificado do professor (Aula 6):** lista nomes e notas de todos os alunos da turma. Não é publicado; veja o [README da Aula 6](aula-06-feedback-do-professor/README.md).
- **Resposta manuscrita da Aula 5:** foi feita à mão, em folha avulsa, e ficou com o professor. Não há cópia. Em seu lugar há um documento de respostas-modelo, feito depois e com apoio de IA, identificado como tal.
- **Registro individual da Aula 8:** a meia página por integrante foi adaptada para uma prova manuscrita na última semana de provas; não há arquivo digital.
- **Parte 2 da Aula 4:** o professor a substituiu pela atividade de orçamento (Aula 7), então a Parte 1 é a versão final da Aula 4.
- **Código-fonte do grupo final (Aula 8):** pertence ao repositório de um colega, que é privado. Aqui entram só a apresentação, um README com o resumo e o link e a contribuição de qualidade de Diego (testes e auditoria, sem o código do grupo).
- **Arquivos gerados e duplicados:** `node_modules/`, a pasta `.git/` e o build (`dist/`) que acompanhavam a cópia do projeto, além de dois `.zip` que repetiam pastas já presentes.

## Verificações feitas no material

| O que | Resultado |
|---|---|
| Orçamento da Aula 4 (R$ 200.000 com reserva de 10%) | Soma das linhas confere |
| Contas da Aula 7 (108 h, R$ 11.550, R$ 12.705; mudança para 117 h e R$ 13.695) | Conferem |
| Planilha da Aula 8, recalculada no LibreOffice | Todos os totais batem com o dossiê em PDF; nenhum erro de fórmula |
| Testes do projeto do grupo final (Aula 8) | 46 testes passando, cobertura de linhas de 99,48% e `tsc --noEmit` sem erros |
| Testes de aceitação e acessibilidade (contribuição de qualidade, Aula 8) | 116 testes na suíte completa: 113 passam, 0 falham, 3 pendências marcadas; cobertura de linhas de 99,74%; auditoria em Chrome real sem violações axe (feito com apoio de IA, proposta ao grupo) |
| Contagem de tarefas do Kanban da Aula 4 | **Divergência:** os textos dizem 48, a tabela tem 46 (detalhes na [Aula 4](aula-04-trabalho-pratico-parte-1/README.md)) |
| Segredos, e-mails e caminhos absolutos | Nenhum nos arquivos publicados (o slide de demonstração da Aula 8 mostra um usuário e uma senha fictícios, de ambiente de teste) |

## Estrutura

```
gestao-de-projetos/
├── README.md
├── .gitignore
├── aula-01-introducao-e-scrum-game/
├── aula-02-arquitetura-de-sistemas/
├── aula-03-arquitetura-de-sistemas-parte-2/
├── aula-04-trabalho-pratico-parte-1/
│   ├── material/  entrega-do-grupo/  apresentacao-editavel/
├── aula-05-estudo-dirigido-scrum-e-ia/
├── aula-06-feedback-do-professor/
├── aula-07-do-backlog-ao-orcamento/
│   ├── material/  entrega-do-grupo/
└── aula-08-arquitetura-de-ia-equipes-e-releases/
    ├── material/  grupo-anterior-O3/
    └── grupo-final-R4/  (inclui contribuicao-qualidade/)
```

## Créditos e uso

Os slides e enunciados são do professor Igor Guimarães e pertencem a ele e à FANS. Os trabalhos em grupo são de seus integrantes. O repositório existe para registrar o percurso de estudo de Diego e não substitui o material oficial da disciplina.
