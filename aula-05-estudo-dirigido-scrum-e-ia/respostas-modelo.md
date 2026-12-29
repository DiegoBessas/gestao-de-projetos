# Aula 5: respostas-modelo do estudo dirigido "Do Scrum à Inteligência Artificial"

> **Aviso sobre a origem deste documento**
>
> Este é um **material de estudo e referência**, escrito **depois** que a atividade foi entregue e encerrada. Ele **não é** a resposta manuscrita que o aluno entregou ao professor e **não substitui** a autoria individual que o enunciado exigia.
>
> O enunciado original determinava respostas manuscritas, individuais, sem uso de IA. Esse prazo acabou: a atividade foi feita em sala e entregue em folha avulsa, a disciplina foi finalizada e toda a turma já entregou. Este documento foi elaborado com apoio de IA (Claude), a pedido do aluno, apenas para mostrar **como seria uma resposta completa e bem fundamentada** a cada questão. Quem for usá-lo para estudar (ou para uma atividade futura semelhante) deve refazer as respostas com as próprias palavras.

| | |
|---|---|
| **Disciplina** | Gestão de Projetos (Ágeis), FANS, 4º período |
| **Atividade** | Estudo dirigido individual "Do Scrum à Inteligência Artificial" (Aula 5, outubro de 2026) |
| **Enunciado** | [`material/FANS - Aula 5 - Do Scrum à IA.pdf`](material/FANS%20-%20Aula%205%20-%20Do%20Scrum%20%C3%A0%20IA.pdf) |
| **Aluno** | Diego |
| **Natureza deste arquivo** | Respostas-modelo (referência), **não** a entrega original |

## Como ler este documento

Cada questão tem quatro blocos:

1. **O que a questão pede**: o comando decomposto em itens verificáveis.
2. **Resposta-modelo**: texto que obteria nota máxima nos critérios do enunciado, em primeira pessoa e com a linguagem de um aluno.
3. **Por que esta resposta pontua**: ligação com os critérios (fundamentos 3,0; aplicação 3,0; análise crítica 3,0; clareza e autoria 1,0).
4. **Armadilha comum**: o erro que costuma limitar a nota ("respostas genéricas, sem ligação com a situação proposta, terão avaliação limitada", diz o enunciado).

As respostas são mais longas do que as de uma folha manuscrita, de propósito: servem para estudo. Para uma prova à mão, cada resposta pode ser condensada nos itens em **negrito**.

---

## Dados do estudo de caso (usados nas questões 8 a 10)

Equipe de seis pessoas, módulo de estoque de um ERP varejista, Sprints de duas semanas, Trello + GitHub + testes automatizados, agente de IA apoiando a programação.

| Coluna do quadro | Itens | Observação |
|---|---:|---|
| A fazer | 4 | |
| Em desenvolvimento | 6 | já é uma pessoa por item, sem folga |
| Aguardando revisão/testes | **8** | maior fila do quadro |
| Concluídos | 3 | |
| **Total** | **21** | |

Contas que sustentam o diagnóstico:

- Itens **em andamento mas não concluídos**: 6 + 8 = **14** (14 ÷ 21 ≈ **67%** do quadro). Só 3 de 21 (≈ **14%**) estão concluídos.
- A fila de revisão/testes (8) é **mais que o dobro** dos concluídos (3) e **maior que o trabalho em desenvolvimento** (6): o trabalho entra mais rápido do que sai.
- Há **6 pessoas** e **14** itens em andamento: mais que 2 itens por pessoa, o que gera troca de contexto.
- Fatos adicionais: um item "concluído" pelo agente **falhou em teste de integração**; o cliente encontrou **divergências nos cálculos de reposição**; **não há limite de WIP**; **critérios de aceite vagos**; o PO pede uma funcionalidade **urgente**.

---

## Questão 1: Fundamentos (por que o ágil surgiu)

### O que a questão pede
(a) Explicar, com palavras próprias, **por que** os métodos ágeis surgiram. (b) Citar **duas diferenças** entre trabalhar de modo ágil e executar um plano fixo até o fim.

### Resposta-modelo

Os métodos ágeis surgiram porque o desenvolvimento de software lida com **incerteza**: o cliente muitas vezes só entende o que quer quando vê algo funcionando, os requisitos mudam durante o projeto e problemas técnicos só aparecem na construção. Abordagens muito rígidas, que definem tudo no início e só entregam no fim, **adiam o feedback** até fases avançadas, quando corrigir é caro e o produto pode já não atender à necessidade. O Manifesto Ágil (2001) consolidou outra orientação: valorizar a colaboração com o cliente, o software funcionando, a resposta a mudanças e as interações entre as pessoas. O próprio manifesto reconhece valor nos itens da direita (processos, documentação, planejamento), então agilidade **não é falta de plano**.

Duas diferenças entre o ágil e executar um plano fixo até o fim:

1. **Momento do feedback.** No plano fixo, o primeiro contato do cliente com o produto acontece perto do fim. No ágil, cada Sprint termina com um incremento que pode ser demonstrado e avaliado, então o time **valida hipóteses com frequência** e corrige cedo.
2. **Tratamento da mudança.** No plano fixo, mudança é desvio do escopo que precisa ser contido. No ágil, mudança é **informação**: o Product Backlog é reordenado conforme o que se aprende, e o time **adapta o caminho com base em evidências** em vez de insistir no plano original.

(Poderiam entrar ainda: planejar em níveis adequados em vez de detalhar tudo de uma vez, e medir progresso por software funcionando e não por fases concluídas.)

### Por que esta resposta pontua
Explica a **causa** (incerteza, feedback tardio), não só define "ágil"; apresenta as duas diferenças pedidas, numeradas, e cada uma tem contraste explícito entre os dois modelos. Corrige o equívoco de que ágil significa "sem planejamento", como o texto-base adverte.

### Armadilha comum
Listar os quatro valores do Manifesto de memória sem dizer **por que surgiram**, ou dizer que o ágil "é mais rápido". O texto-base fala de feedback e adaptação, não de velocidade.

---

## Questão 2: Fluxo de entrega

### O que a questão pede
Descrever a trajetória de uma demanda do **necessidade do cliente** até o **incremento utilizável**, incluindo **backlog, critérios de aceite e validação**.

### Resposta-modelo

Uso o exemplo do texto-base: um supermercado precisa controlar rupturas de estoque.

1. **Descoberta.** O Product Owner (PO) conversa com os usuários e define o **problema de negócio** (por exemplo, "perdemos vendas porque o produto acaba sem aviso"), não uma solução pronta.
2. **Product Backlog.** A equipe transforma a necessidade em itens, por exemplo "como gerente, quero ser alertado quando um produto ficar abaixo do mínimo", cada um com **critérios de aceite verificáveis** (como saberemos que a necessidade foi atendida?). O PO **ordena** o backlog por valor.
3. **Refinamento.** O time esclarece dúvidas, identifica dependências e **divide itens grandes** em incrementos menores, de modo que caibam em uma Sprint.
4. **Planejamento da Sprint.** O time seleciona o que é viável dentro da capacidade, define o **objetivo da Sprint** e explicita como vai trabalhar.
5. **Execução.** Os desenvolvedores implementam, testam, integram e revisam. O trabalho fica visível no quadro e os **impedimentos são tratados rápido** (Daily).
6. **Validação.** Testes automatizados e revisão confirmam os critérios de aceite e a **Definition of Done (DoD)**. Na **Review**, o incremento é demonstrado ao PO e às partes interessadas.
7. **Entrega e aprendizado.** O incremento é liberado conforme o contexto. A **Retrospectiva** examina o processo, e o feedback realimenta o backlog.

O ponto central é que **entregar não é mover o cartão para "Concluído"**: o resultado precisa atender aos acordos de qualidade (DoD) e estar pronto para uso ou liberação.

### Por que esta resposta pontua
Percorre toda a trajetória na ordem, inclui os três elementos obrigatórios (backlog, critérios de aceite, validação) e usa um caso concreto. Termina ligando ao conceito de DoD, que o texto-base destaca.

### Armadilha comum
Descrever só o "código" (programar, testar, publicar) e esquecer as etapas de **descoberta e refinamento**, ou tratar o critério de aceite como algo escrito no fim.

---

## Questão 3: Scrum e Kanban

### O que a questão pede
(a) **Diferenciar** Scrum e Kanban. (b) Explicar **uma situação** em que visualização do fluxo e limite de WIP ajudariam uma equipe **Scrum**.

### Resposta-modelo

**Scrum** é um **framework** para problemas complexos, com **papéis** (Product Owner, Scrum Master, Developers), **eventos** (Sprint, Planning, Daily, Review, Retrospective) e **artefatos** (Product Backlog, Sprint Backlog, Incremento). O trabalho acontece em **ciclos de duração fixa** (Sprint) que servem de ciclo de inspeção e adaptação. **Kanban** é um método para **visualizar e gerenciar o fluxo** contínuo de trabalho: quadro com colunas, **limites de trabalho em progresso (WIP)** e **métricas de fluxo** (lead time, cycle time, throughput), sem exigir papéis nem iterações de duração fixa.

| Aspecto | Scrum | Kanban |
|---|---|---|
| Cadência | Sprints de duração fixa | Fluxo contínuo |
| Papéis | PO, Scrum Master, Developers | Nenhum prescrito |
| Limite de trabalho | Capacidade da Sprint (o que cabe no ciclo) | **Limite de WIP por coluna** |
| Foco | Inspeção e adaptação a cada Sprint | Fluxo e gargalos |
| Métricas típicas | Objetivo da Sprint, incremento entregue | Lead time, cycle time, throughput |

Os dois **não se excluem**: o texto-base diz que Scrum, Kanban e DevOps não são sinônimos e podem se complementar no mesmo produto.

**Situação em que ajudariam um time Scrum.** Uma equipe Scrum planeja 12 itens para a Sprint e, para "adiantar", todos começam um item novo assim que terminam de programar o seu. No meio da Sprint, 9 itens estão "em teste" e nenhum chegou ao fim; se os testes não terminarem, a Sprint termina sem incremento utilizável. Se o quadro **mostrasse** a fila na coluna de teste e houvesse um **limite de WIP** nessa coluna (por exemplo, 3), quem terminasse de programar teria de **ajudar a testar** antes de começar outro item. O time passa a **terminar antes de começar mais**, o fluxo se estabiliza e o objetivo da Sprint fica protegido.

### Por que esta resposta pontua
Diferencia pelos aspectos certos (estrutura vs. fluxo, ciclos vs. contínuo), reconhece a complementaridade e dá uma situação **dentro de uma equipe Scrum**, que é o que a questão pede, com a consequência (terminar antes de começar mais).

### Armadilha comum
Dizer que "Kanban não tem prazo" ou que "Scrum é para software e Kanban para manufatura". Também é erro dar um exemplo de equipe Kanban, quando a questão pede Scrum.

---

## Questão 4: Ferramentas e evidências

### O que a questão pede
(a) Por que "usamos ágil porque temos Trello" é **insuficiente**. (b) **Três evidências observáveis** de boa gestão do backlog e do acompanhamento do trabalho.

### Resposta-modelo

Ter Trello (ou Jira, ou Azure DevOps) só mostra que existe um **lugar** para registrar cartões. Ferramenta não é prática: o texto-base lembra que um quadro com dezenas de cartões em "Em andamento" pode **parecer ativo e esconder pouca entrega real**. Agilidade está em **como** o time decide, prioriza, limita o trabalho, valida e aprende. O Trello pode ser usado em um processo totalmente em cascata, com cartões que ninguém lê e sem nenhuma conversa com o cliente.

Três evidências observáveis de boa gestão:

1. **Backlog ordenado por valor, com itens pequenos e critérios de aceite verificáveis.** Observa-se que o topo está refinado, cada item diz como será validado e o PO consegue explicar por que o item 1 vem antes do 5.
2. **Fluxo limitado e visível: limites de WIP respeitados e poucos cartões "envelhecendo".** Observa-se que as colunas intermediárias não acumulam fila e que impedimentos aparecem rapidamente no quadro, com responsável.
3. **Métricas de fluxo e de qualidade acompanhadas, com decisões registradas.** Observa-se lead time/cycle time e throughput, taxa de retrabalho, e que a Retrospectiva gera ações que reaparecem no backlog ou no quadro.

(Outras evidências aceitáveis: Definition of Done escrita e usada; cartões ligados a pull requests e testes; demonstrações regulares com feedback registrado.)

### Por que esta resposta pontua
Argumenta *por que* é insuficiente (ferramenta vs. prática, com o exemplo do quadro cheio), e as três evidências são **observáveis** (alguém pode olhar e ver), não intenções.

### Armadilha comum
Citar "reunião diária" ou "equipe motivada" como evidência: isso é prática ou clima, não algo observável no backlog e no acompanhamento.

---

## Questão 5: IA no ciclo de desenvolvimento

### O que a questão pede
Escolher **três etapas** entre requisitos, planejamento, programação, testes e documentação. Para cada uma: **um uso útil de IA** e **uma verificação humana indispensável**.

### Resposta-modelo

| Etapa | Uso útil da IA | Verificação humana indispensável |
|---|---|---|
| **Requisitos** | Resumir entrevistas com usuários, sugerir histórias de usuário e rascunhar critérios de aceite a partir de um problema de negócio | O PO e o time **validam com o negócio** se a história representa a necessidade real, se os critérios são verificáveis e se nada foi inventado; conferir **privacidade** dos dados das entrevistas |
| **Programação** | Gerar trechos de código, telas e APIs, e explicar código legado | **Revisão de código por outra pessoa** e **testes automatizados executados de verdade**: a IA pode produzir código incorreto, vulnerável, desnecessário ou incoerente com a arquitetura |
| **Testes** | Sugerir casos de teste, inclusive de borda, a partir dos critérios de aceite | Alguém **executa** os testes e confere se eles realmente falham quando deveriam (um teste gerado pela mesma IA que escreveu o código pode repetir o mesmo erro) e se cobrem os critérios, com **teste independente** |

Em todas as etapas, a responsabilidade pelo resultado, pelos dados e pela segurança continua com a **equipe**, tanto com um assistente (que propõe e o humano revisa) quanto com um agente (que executa passos dentro das permissões que recebeu).

### Por que esta resposta pontua
Cada etapa tem um uso útil **e** uma verificação específica, não genérica ("conferir tudo"), e mostra a diferença entre assistência e autonomia que o texto-base destaca. A observação sobre testes escritos pela mesma IA mostra análise crítica.

### Armadilha comum
Trocar a verificação humana por "ler o resultado". O que se pede é uma **verificação concreta** (revisão por par, execução de teste, validação com o negócio).

---

## Questão 6: Produtividade e qualidade

### O que a questão pede
Um desenvolvedor com IA termina **5 tarefas**, mas **3 voltam por defeitos**. Houve ganho de produtividade? Argumentar com **pelo menos dois indicadores/critérios**, sem confundir **produção de código com valor entregue**.

### Resposta-modelo

**Não dá para afirmar que houve ganho; os números disponíveis sugerem que o ganho é pequeno ou inexistente.** Contar as 5 tarefas como "terminadas" mede **produção**, não valor. Das 5, **3 voltaram (60%)**, então só 2 foram aceitas sem retrabalho. O próprio texto-base compara dois cenários parecidos: contar 12 itens em vez de 8 não comprova mais valor quando 4 voltam e a homologação atrasa.

Indicadores para decidir:

1. **Taxa de retrabalho / de defeitos escapados**: 3 de 5 = **60%** das tarefas voltaram. Esse número, sozinho, já impede chamar as 5 de "entrega".
2. **Throughput líquido (tarefas concluídas sem retorno)**: **2** por período, que deve ser comparado com o período anterior à IA. Se antes o desenvolvedor entregava 2 ou 3 tarefas sem retorno, o ganho é nulo.
3. **Lead time / cycle time total**, incluindo o tempo de correção e de espera por revisão. Se o tempo "do pedido à conclusão **de verdade**" não diminuiu, a velocidade de programação não virou velocidade de entrega.
4. **Impacto no cliente e na fila de revisão**: defeitos que chegam ao cliente, ou que sobrecarregam quem revisa, deslocam o custo para a próxima etapa.

Para concluir com rigor eu compararia **o mesmo tipo e tamanho de tarefa** antes e depois da IA, porque tarefas diferentes não são comparáveis. Outra observação: não se deve usar story points ou contagem de tarefas como nota individual, já que **velocidade não é medida universal de produtividade**, e uma melhoria local pode só deslocar o gargalo.

**Conclusão:** hoje há ganho de *velocidade de codificação*, mas **ainda não há evidência de ganho de produtividade** (valor entregue com qualidade). A pesquisa DORA 2025, que descreve a IA como **amplificador** de capacidades e fragilidades já existentes, aponta na mesma direção: sem testes e revisão fortes, a IA amplia o retrabalho.

### Por que esta resposta pontua
Usa **mais de dois indicadores** (cumprindo "ao menos dois"), faz as contas do enunciado (3 de 5 = 60%), separa produção de valor e conecta com a fonte do estudo.

### Armadilha comum
Responder "sim, produziu mais" ou "não, a IA é ruim". A nota está em **argumentar com indicadores**, não em defender uma posição.

---

## Questão 7: Sprint e estimativas

### O que a questão pede
Se a IA reduz o tempo de programação, a equipe deve **automaticamente** encurtar a Sprint ou aumentar a velocidade planejada? Explicar como faria **um experimento controlado** para decidir.

### Resposta-modelo

**Não, não automaticamente.** Programar mais rápido não significa entregar valor mais rápido: a IA pode acelerar a implementação e **aumentar a fila de testes, revisão e homologação**, como mostra o estudo de caso do ERP. A duração da Sprint existe para ter ciclos de feedback e inspeção, e ela não precisa diminuir só porque a codificação ficou mais rápida. Aumentar a velocidade planejada com base em expectativa também é arriscado: story points não são medida universal de produtividade, e uma meta mais alta pode empurrar o time a aceitar trabalho sem qualidade.

**Experimento controlado (proposta):**

1. **Hipótese:** "com uso de IA e a nossa DoD atual, o time entrega mais valor por Sprint sem aumentar o retrabalho."
2. **Linha de base:** medir 2 a 3 Sprints **antes** (ou as últimas já existentes): throughput de itens concluídos, cycle time, taxa de retrabalho/defeitos, tamanho da fila de revisão.
3. **Mudança controlada:** alterar **uma variável por vez**. Por exemplo, manter a Sprint em 2 semanas e **aumentar o planejado em 10 a 15%** apenas nos itens de risco baixo e critérios claros, mantendo DoD, revisão e testes iguais. Não mexer em outras práticas ao mesmo tempo.
4. **Duração e comparabilidade:** rodar **2 a 3 Sprints** com a mudança, comparando itens de tamanho e natureza parecidos.
5. **Critérios de decisão definidos antes:** aceitar a mudança se o throughput **líquido** (sem retorno) subir, o cycle time total não piorar, o retrabalho ficar em um limite combinado e a fila de revisão não crescer. Se qualquer um piorar, **reverter** ou ajustar.
6. **Inspecionar e adaptar:** discutir os dados na Retrospectiva e só então decidir mudar a duração da Sprint ou a capacidade.

### Por que esta resposta pontua
Responde "não automaticamente" com justificativa, e o experimento tem os elementos de um desenho controlado: hipótese, linha de base, uma variável, período, critérios antes dos resultados e reversão. Alinha-se com a frase do texto-base: "experimentar, inspecionar dados, identificar gargalos e adaptar".

### Armadilha comum
Dizer "sim, a Sprint pode ser menor porque a IA é rápida" ou propor o experimento sem **critérios de sucesso** definidos antes.

---

## Questão 8: Diagnóstico do ERP

### O que a questão pede
Com base no quadro: **o principal gargalo, dois riscos e duas ações imediatas**, explicando **como cada ação afeta o fluxo**.

### Resposta-modelo

**Principal gargalo:** a coluna **"Aguardando revisão/testes"**, com **8 itens**, a maior fila do quadro: mais que o dobro dos 3 concluídos e maior que os 6 em desenvolvimento. A IA acelerou a programação (telas e APIs), mas a capacidade de **revisar e testar não acompanhou**, então o trabalho se acumula entre "programado" e "concluído". Há **14 itens em andamento** (6 + 8) para 6 pessoas e só 3 concluídos (≈ 14% de 21): o time está começando muito e terminando pouco.

**Dois riscos:**

1. **Defeitos chegando ao cliente.** O cliente já encontrou **divergências nos cálculos de reposição**, e um item dado como pronto pelo agente **falhou no teste de integração**. Com 8 itens esperando revisão sob pressão, cresce a chance de aprovar sem rigor.
2. **Sobrecarga e perda de previsibilidade.** Sem limite de WIP, o pedido urgente do PO tende a virar o 15º item em andamento, aumentando troca de contexto, o tempo de espera e o risco de **não cumprir o objetivo da Sprint**. Os critérios de aceite vagos geram retrabalho e discussão tardia sobre o que "estar pronto" significa.

**Duas ações imediatas:**

1. **Parar de começar e passar a terminar (*swarming*) e definir limites de WIP.** Por exemplo: "Em desenvolvimento" ≤ 4 e "Aguardando revisão/testes" ≤ 4, com a regra de que, enquanto a fila de revisão estiver cheia, **ninguém puxa item novo**: quem terminou de programar ajuda a revisar e testar. *Efeito no fluxo:* reduz a fila, diminui o cycle time (os itens deixam de esperar parados) e **torna visível** o gargalo em vez de escondê-lo.
2. **Reforçar a Definition of Done e os critérios de aceite dos itens abertos, com revisão e teste independentes para o que o agente gera.** Reescrever os critérios vagos (começando pelos de reposição) e exigir, antes de "Concluído": testes automatizados passando no CI, revisão humana de outra pessoa e validação dos cálculos com exemplos do PO. *Efeito no fluxo:* **corta o retrabalho** (itens deixam de voltar), diminui o número de reentradas na fila e reduz defeitos que chegam ao cliente.

### Por que esta resposta pontua
Aponta **um** gargalo e prova com números do quadro, traz os dois riscos com ligação direta aos fatos do caso, e **cada ação** explica seu efeito no fluxo, como a questão exige.

### Armadilha comum
Apontar a IA como "problema" ou propor "contratar mais gente" sem relacionar com o quadro. O gargalo não é a IA, e sim o fluxo que não absorve a velocidade que ela deu à programação.

---

## Questão 9: Plano de melhoria para duas semanas

### O que a questão pede
Para as próximas duas semanas do ERP: **uma política de WIP, dois critérios de aceite para os alertas de estoque, uma regra de Definition of Done e duas métricas de acompanhamento**.

### Resposta-modelo

**1. Política de WIP**

- Limite de **4** itens em "Em desenvolvimento" e **4** em "Aguardando revisão/testes" (8 em andamento no total, contra 14 hoje; o time tem 6 pessoas).
- **Regra de puxar da direita para a esquerda:** antes de iniciar um item novo, verificar se há algo na coluna de revisão/testes que se possa ajudar a concluir.
- **O trabalho gerado pelo agente de IA conta como WIP** até passar pela DoD: "gerado" não é "pronto".
- Se um limite for atingido, o time **para e resolve a fila** (revisões antes de novos desenvolvimentos). O limite será revisado na Retrospectiva com base nos dados.

**2. Dois critérios de aceite para os alertas de estoque** (formato Dado/Quando/Então)

- **CA1 (disparo correto).** *Dado* um produto com estoque mínimo de 20 unidades, *quando* o estoque atual passar a **19 ou menos**, *então* o sistema deve gerar um alerta que mostre produto, estoque atual e estoque mínimo, visível no painel de reposição **em até 1 minuto**; *e* com estoque **igual a 20 ou maior** não deve gerar alerta. (A regra de borda "abaixo do mínimo = estritamente menor" é combinada com o PO.)
- **CA2 (cálculo da reposição conferido).** *Dado* um alerta ativo, *quando* o painel exibir a quantidade sugerida de reposição, *então* ela deve coincidir com **3 exemplos calculados e assinados pelo PO** (incluindo um caso de borda), e um alerta **não pode aparecer duplicado** para o mesmo produto.

(Cada critério é verificável com um teste automatizado e uma checagem manual do PO, justamente para eliminar a vagueza que causa retrabalho.)

**3. Regra de Definition of Done**

Um item só vai para "Concluído" quando: (a) cumpre **todos** os critérios de aceite; (b) tem **testes automatizados passando no CI**, incluindo teste de integração; (c) foi **revisado por uma pessoa que não é a autora**, com atenção extra ao código gerado por IA; (d) foi **validado no ambiente de homologação**, com o PO ou um representante, nos cálculos que afetam o cliente; (e) não deixa **defeito crítico aberto**.

**4. Duas métricas de acompanhamento**

| Métrica | Como medir | Meta para as duas semanas |
|---|---|---|
| **Tempo na fila de revisão/testes** (parte do cycle time) | Dias médios entre "pronto para revisão" e "concluído" | Reduzir a fila de **8 para no máximo 4** itens e cair o tempo médio de espera |
| **Taxa de retrabalho** | Itens que voltaram após "Concluído" ÷ itens concluídos na Sprint | Abaixo de **15%**, com **zero** divergência de cálculo reportada pelo cliente |

(O **throughput** de itens concluídos também seria acompanhado, mas lido *junto* com o retrabalho, para não premiar apenas quantidade.)

### Por que esta resposta pontua
Cumpre **exatamente** os itens pedidos (1 política, 2 critérios, 1 regra, 2 métricas), é específica para os alertas de estoque e usa os números do caso. Os critérios de aceite são testáveis, que é o contrário dos "vagos" do enunciado.

### Armadilha comum
Critérios como "o alerta deve funcionar bem" ou "o sistema deve ser rápido" (não verificáveis), ou limites de WIP sem explicar o que acontece quando o limite é atingido.

---

## Questão 10: Decisão gerencial

### O que a questão pede
O PO pede uma funcionalidade **urgente**, mas há defeitos e testes acumulados. **Negociar a prioridade e organizar a resposta do time**, considerando **valor, risco, capacidade, transparência e uso responsável da IA**, e **defender** a decisão.

### Resposta-modelo

**Decisão:** não dizer "sim" nem "não" de imediato. Eu levaria ao PO **os dados do quadro** e propostas de **troca**, preservando o que protege o cliente.

**1. Transparência.** Mostrar ao PO o quadro: 14 itens em andamento, 8 aguardando revisão, só 3 concluídos, um item que falhou na integração e **divergências nos cálculos de reposição já encontradas pelo cliente**. Explicar que aceitar mais trabalho **sem capacidade** vai aumentar o tempo de espera de *tudo*, inclusive da própria funcionalidade urgente.

**2. Valor e risco.** Perguntar ao PO **qual é o valor e o prazo reais** da urgência (qual problema de negócio, qual data, qual custo de esperar) e comparar com o **risco** dos defeitos de cálculo: erro em reposição afeta a confiança do cliente e pode gerar prejuízo, então não pode ficar para depois sem decisão consciente.

**3. Capacidade.** O PO decide a **ordem de valor**, e o time informa a **capacidade**. Eu proporia:
- **Fatiar** a funcionalidade urgente no **menor incremento que gere valor** (um corte fino e utilizável).
- **Trocar, não somar:** o item urgente entra **no lugar** de itens de tamanho equivalente do backlog da Sprint (que voltam ao backlog), em vez de aumentar o WIP.
- Reservar capacidade **primeiro** para a **correção dos defeitos de reposição**, que protege o cliente e libera a fila; só depois o time puxa o urgente, ou o puxa em paralelo, com um limite de WIP de 1 para itens urgentes.

**4. Organização do time.** Mutirão (*swarming*) para esvaziar a fila de revisão/testes nos primeiros dias; DoD mantida, sem atalhos mesmo para o urgente; Daily focada em desbloquear a fila.

**5. Uso responsável da IA.** A IA pode acelerar o urgente, mas com controles: **especificação e critérios de aceite escritos antes** (e validados pelo PO); **testes independentes** do código gerado, com revisão humana de quem não o gerou; agente com **permissões mínimas** e sem dados sensíveis; **rastreabilidade** (o que foi gerado por IA e por quem foi revisado). A equipe continua **responsável pelo resultado**, e "o agente disse que está pronto" não é critério de conclusão.

**Defesa da decisão:** priorizar apenas pela urgência aumentaria os defeitos e a fila. Priorizar **valor com transparência**, trocando em vez de somar, entrega o essencial do urgente **mais cedo e com qualidade** e mantém a confiança do PO e do cliente. A decisão final de ordenar o backlog é do PO; a nossa parte é garantir que ele decida **com dados**.

### Por que esta resposta pontua
Percorre os cinco fatores pedidos (valor, risco, capacidade, transparência, IA), propõe ações concretas (fatiar, trocar, WIP de 1 para urgentes, mutirão) e **defende** a posição, respeitando os papéis do Scrum (o PO ordena, o time estima a capacidade).

### Armadilha comum
Aceitar tudo ("o cliente manda") ou recusar tudo ("a Sprint está fechada"). Ambas ignoram a negociação por dados que o enunciado pede.

---

## Resumo: mapa das questões nos critérios de avaliação

| Questão | Tipo | Conceitos centrais | Critérios mais exigidos |
|---|---|---|---|
| 1 | Fundamentos | Incerteza, feedback, Manifesto Ágil | Fundamentos |
| 2 | Fundamentos | Backlog, critérios de aceite, DoD, Review | Fundamentos, aplicação |
| 3 | Fundamentos | Scrum x Kanban, WIP | Fundamentos, aplicação |
| 4 | Análise | Ferramenta x prática, evidências observáveis | Análise, aplicação |
| 5 | Análise | Assistência x autonomia, verificação humana | Análise, aplicação |
| 6 | Análise | Retrabalho, throughput líquido, lead time | Análise crítica |
| 7 | Análise | Experimento controlado, velocidade | Análise crítica |
| 8 | Decisão | Gargalo, riscos, fluxo | Aplicação ao caso |
| 9 | Decisão | WIP, CA, DoD, métricas | Aplicação ao caso |
| 10 | Decisão | Negociação com o PO, IA responsável | Análise crítica, decisões |

## Glossário rápido

| Termo | Significado neste estudo |
|---|---|
| **WIP** (*work in progress*) | Quantidade de itens em andamento ao mesmo tempo; o limite impede começar mais do que se consegue terminar |
| **Lead time** | Tempo do pedido (item solicitado) até a conclusão |
| **Cycle time** | Tempo desde o início efetivo do trabalho até a conclusão |
| **Throughput** | Quantidade de itens concluídos por período |
| **Critério de aceite** | Condição verificável que mostra que a necessidade foi atendida |
| **Definition of Done (DoD)** | Acordo de qualidade que define quando um incremento está concluído |
| **Incremento** | Resultado utilizável da Sprint, que satisfaz a DoD |
| **Swarming** | O time se concentra para terminar um item ou esvaziar uma fila, em vez de abrir novos |

> Os pontos de início e fim de lead time e cycle time devem ser combinados pela equipe, como diz o texto-base.

## Fontes consultadas

- Enunciado e texto-base da própria atividade: [`material/FANS - Aula 5 - Do Scrum à IA.pdf`](material/FANS%20-%20Aula%205%20-%20Do%20Scrum%20%C3%A0%20IA.pdf) (conceitos, números do estudo de caso e critérios de avaliação).
- SCHWABER, Ken; SUTHERLAND, Jeff. **The Scrum Guide**. 2020. Disponível em: <https://scrumguides.org/>.
- BECK, Kent et al. **Manifesto for Agile Software Development**. 2001. Disponível em: <https://agilemanifesto.org/>.
- DORA / GOOGLE CLOUD. **State of AI-assisted Software Development**. 2025. Disponível em: <https://dora.dev/research/2025/dora-report/>. (Apresenta a IA como amplificador; a pesquisa ouviu quase 5 mil profissionais.)
- FOWLER, Martin. **Some thoughts on LLMs and Software Development**. 2025. Disponível em: <https://martinfowler.com/articles/202508-ai-thoughts.html>. (Natureza não determinística dos modelos e necessidade de verificar as saídas.)
- THOUGHTWORKS. **Engenharia de software com IA: a nova era do desenvolvimento**. 2025. Disponível em: <https://www.thoughtworks.com/pt-br/perspectives/edition36-ai-first-software-engineering/article>.

Os vídeos indicados na trilha de estudo (Martin Fowler, Dave Farley e Glyn Roberts) **não foram assistidos** na elaboração deste documento; as ideias atribuídas a eles vêm apenas das descrições e perguntas-guia do enunciado.

---

[Voltar ao README da Aula 5](README.md)
