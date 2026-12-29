# Plataforma de Apoio ao Estudante Universitário — Gestão de Projetos Ágeis (Parte 1)

**Grupo:** 03  
**Professor:** Igor Luiz  
**Entrega:** versão atualizada do trabalho apresentado em sala (Parte 1: planejamento do projeto)

---

## 1. Integrantes

- Diego (4º período)
- José (2º período)
- Wdson (4º período)

## 2. Descrição resumida do projeto e objetivos

A **Plataforma de Apoio ao Estudante Universitário** é um sistema digital (site e aplicativo) que reúne a vida acadêmica do aluno em um só lugar: tarefas, notas, materiais e dúvidas. O trabalho consiste em **planejar o projeto de forma ágil**: montar e priorizar o backlog, dividir o desenvolvimento em sprints, dimensionar uma equipe simulada e um orçamento, e organizar o acompanhamento em quadro Kanban. Não há desenvolvimento real de software.

**Objetivos do produto (briefing do PO):**
1. Gerenciar tarefas acadêmicas (provas, trabalhos e atividades).
2. Centralizar materiais de estudo, links e arquivos.
3. Promover troca de conhecimento entre estudantes.
4. Monitorar desempenho acadêmico e engajamento.
5. Apoiar a organização pessoal com lembretes, dicas e calendários externos.

**Público-alvo:** estudantes, professores e tutores, e a coordenação acadêmica.  
**Restrições do projeto:** 3 meses, R$ 200.000, 6 sprints de 2 semanas. Custo e prazo são fixos; o escopo é a variável de ajuste.  
**Papéis:** o professor atua como Product Owner. A equipe de desenvolvimento é **simulada** (7 profissionais) e independente dos integrantes reais do grupo, que conduzem o processo ágil.

## 3. Ferramentas e tecnologias utilizadas

**Tecnologias do produto (planejadas):**

| Camada | Escolha |
| --- | --- |
| Back-end | Python + FastAPI |
| Front-end | React + TypeScript |
| App mobile | Capacitor (Android e iOS), sem PWA |
| Site | React responsivo (mesmo código do app) |
| Banco de dados | PostgreSQL |
| Arquivos | Cloudflare R2 ou S3 |
| Alertas | Firebase + Celery/Redis |
| Infraestrutura e deploy | Docker + GitHub Actions + Render |

**Ferramentas usadas na gestão e na elaboração do trabalho:** Trello (quadro Kanban), Figma e GitHub (planejados para o projeto), planilha Excel (backlog e quadro de acompanhamento), apresentação em PDF e assistente de IA (Claude) como apoio à redação e à organização dos documentos. [Confirmem esta lista antes de enviar.]

## 4. Organização das atividades e responsabilidades

**4.1. Equipe de desenvolvimento simulada (planejada)**

| Profissional | Dedicação | Sprints | Responsabilidades principais |
| --- | --- | --- | --- |
| Tech Lead / Back-end sênior | Integral | 1 a 6 | Arquitetura, APIs, perfis e permissões, regras de cálculo |
| Front-end pleno | Integral | 1 a 6 | Telas em React com TypeScript |
| Full Stack pleno | Integral | 1 a 6 | APIs, app em Capacitor, alertas e integrações |
| Scrum Master | Meio período | 1 a 6 | Cerimônias, impedimentos e acompanhamento do quadro |
| UX/UI Designer | Integral | 1 a 4 | Protótipos no Figma |
| QA | Integral | 3 a 6 | Testes de aceitação e automáticos |
| DevOps | Meio período | 1, 2, 5 e 6 | Infraestrutura, deploy, chaves de push e publicação nas lojas |

**4.2. Integrantes reais do grupo (atividades do trabalho)**

| Atividade | Responsável(is) | Status |
| --- | --- | --- |
| Backlog inicial e estimativas | [preencher] | Concluído |
| Priorização e divisão em sprints | [preencher] | Concluído |
| Equipe simulada e orçamento | [preencher] | Concluído |
| Tecnologias e quadro Kanban | [preencher] | Concluído |
| Apresentação da Parte 1 | [preencher] | Concluído |
| README, backlog e prints para a entrega | [preencher] | Concluído nesta entrega |

## 5. Correções realizadas após a apresentação

Veja o detalhamento em `02_Evidencias/Evolucao_do_trabalho.md`. Resumo:

1. Apresentação reduzida ao escopo da Parte 1 (planejamento do projeto).
2. Equipe de desenvolvimento separada da equipe real do trabalho e tratada como equipe simulada (orientação do professor).
3. Duração e quantidade de sprints definidas pelo grupo: 6 sprints de 2 semanas (liberdade dada pelo professor).
4. Quadro Kanban com tarefas, responsáveis e horas por sprint, em planilha.
5. App mobile definido somente com Capacitor, sem PWA.
6. Riscos, reserva de risco (10%) e ordem de corte registrados.
7. [Acrescentem aqui outras correções pedidas pelo professor em sala.]

---

## Conteúdo desta entrega

```
README.md
01_Apresentacao/   apresentação da Parte 1 (PDF)
02_Evidencias/
   Backlog/        backlog, plano de sprints, tarefas e orçamento (xlsx e pdf)
   Quadro_Kanban/  quadro de acompanhamento (planilha em PDF e cartões)
   Prints/         capturas da apresentação e da planilha
   Evolucao_do_trabalho.md
```
