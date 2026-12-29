# Aula 7: Do backlog ao orçamento (SDD e custos)

**Disciplina:** Gestão de Projetos (Ágeis) · **Prof.:** Igor Guimarães (Product Owner) · **FANS, 4º período**
**Atividade:** em grupo · **Grupo:** 3 (O3), com três integrantes · **Valor:** 5 pontos · **Versão do trabalho:** 20/11/2026

## O enunciado

Planejamento e simulação, **sem programação**, com **SDD** (*Spec-Driven Development*, desenvolvimento orientado a especificações): a especificação é a referência para planejar, validar e revisar a entrega.

1. Retomar o backlog e escolher **três funcionalidades** (recorte), justificando valor, dependências e lacunas.
2. Especificar cada uma: objetivo e comportamento, regras de negócio, **três critérios de aceite ou mais**, exceções e qualidade, dependências e limites; requisitos com código (R01, R02...). Revisão com IA para achar ambiguidades.
3. Definir plano técnico e **tarefas** com dependência, responsável e horas.
4. Calcular o **orçamento**: R$ 100 por hora-pessoa, IA a R$ 600 por mês para quatro pessoas, infraestrutura a R$ 300 por mês, 4 semanas, 10 h por semana por integrante (160 h de capacidade) e reserva de 10% (custo total = subtotal × 1,10).
5. Analisar uma **mudança de requisito** antes da implementação e refletir se especificar antes torna o processo cascata.
6. Entregar **um PDF por grupo**, com registro do uso da IA, e apresentar em até 3 minutos.

Critérios (5,0 pontos): qualidade das especificações e dos critérios de aceite (1,5), coerência entre requisitos, plano e tarefas (1,0), estimativas e orçamento justificados (1,5), análise da mudança (0,5), uso crítico da IA e defesa (0,5).

## A entrega do grupo

[`entrega-do-grupo/Trabalho_SDD_Custos_Grupo3.pdf`](entrega-do-grupo/Trabalho_SDD_Custos_Grupo3.pdf): 11 páginas, em quatro partes (especificação, plano e backlog, orçamento, mudança e reflexão), mais o registro do uso da IA.

| Item | O que o grupo definiu |
|---|---|
| **Recorte** | F1 cadastro e login (PB-01); F2 notas e médias (PB-03 + PB-04); F3 agenda com alertas (PB-02). Requisitos R01 a R08 |
| **Ajuste de capacidade** | O grupo tem 3 integrantes, não 4: capacidade de 3 × 10 h × 4 semanas = **120 h** e IA proporcional (R$ 450). Os responsáveis aparecem como Membro A, B e C |
| **Redução de escopo** | A primeira estimativa, com o escopo completo, deu 119 h, mas desequilibrava os membros; 11 h foram adiadas (por exemplo, preferências de canal e antecedência dos alertas, R09), chegando a 108 h |
| **Tarefas** | 32 tarefas (T01 a T32), com 29 h de orientação e validação da IA; tarefas comuns, como o ambiente, contadas uma vez |
| **Orçamento** | 108 h × R$ 100 = R$ 10.800 + IA R$ 450 + infraestrutura R$ 300 = **subtotal de R$ 11.550**; reserva de R$ 1.155; **total de R$ 12.705** |
| **Mudança de requisito** | A média geral do período passa a ponderar cada disciplina pela carga horária: **+9 h** (3 h para atualizar especificação e planejamento), **117 h** e **R$ 13.695 (+7,8%)**; a folga cai de 12 h para 3 h |
| **Alertas** | Só por e-mail e dentro do aplicativo; o push nativo saiu do recorte depois que a simulação da *Daily* mostrou +20 h por certificados e revisão das lojas |

## Verificação das contas

| Cálculo | Resultado |
|---|---|
| 108 h × R$ 100 + R$ 450 + R$ 300 | R$ 11.550 ✔ |
| R$ 11.550 × 1,10 | R$ 12.705 ✔ |
| Mão de obra por funcionalidade: 69 h diretas (25 + 25 + 19) + 39 h compartilhadas | 108 h; R$ 3.913,04 + R$ 3.913,04 + R$ 2.973,92 = R$ 10.800 ✔ |
| Depois da mudança: (117 h × R$ 100 + R$ 750) × 1,10 | R$ 13.695, ou +7,8% sobre R$ 12.705 ✔ |

## Arquivos

- [`material/FANS - Aula 7 - Do Backlog ao Orçamento.pdf`](material/FANS%20-%20Aula%207%20-%20Do%20Backlog%20ao%20Or%C3%A7amento.pdf): enunciado (3 páginas).
- [`entrega-do-grupo/Trabalho_SDD_Custos_Grupo3.pdf`](entrega-do-grupo/Trabalho_SDD_Custos_Grupo3.pdf): trabalho do grupo, como foi entregue.

O trabalho lista os nomes dos três integrantes na primeira página.
