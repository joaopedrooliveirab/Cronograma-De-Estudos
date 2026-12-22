# Feature Specification: Cronograma Orgânico

**Feature Branch**: `001-cronograma-organico`

**Created**: 2026-12-21

**Status**: Draft

**Input**: User description: "Aplicação web de uso pessoal, chamada Cronograma Orgânico, para planejamento, organização e monitoramento do desempenho nos estudos, com os módulos: Matérias, Cronograma de estudos, Pomodoro, Preparações e registro de questões, Dashboard e análise de desempenho, e Persistência dos dados."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Cadastrar matérias e montar o cronograma semanal (Priority: P1)

O usuário cadastra as matérias que estuda (nome e cor) e distribui atividades de estudo e compromissos pessoais em um calendário semanal de segunda a domingo, sem sobreposição de horários.

**Why this priority**: é a base do produto. Matérias alimentam o Pomodoro e o Dashboard, e o cronograma é o objetivo central de "planejar e organizar" os estudos.

**Independent Test**: cadastrar duas matérias, criar atividades de estudo e um compromisso pessoal em dias diferentes, tentar criar uma atividade sobreposta e verificar que ela é bloqueada.

**Acceptance Scenarios**:

1. **Given** nenhuma matéria cadastrada, **When** o usuário cria a matéria "Direito" com uma cor, **Then** ela aparece na lista e fica disponível para seleção nos formulários.
2. **Given** uma matéria cadastrada, **When** o usuário cria uma atividade escolhendo matéria, dia da semana, horário de início e término, **Then** a atividade aparece no dia e horário corretos, na cor da matéria.
3. **Given** o calendário semanal, **When** o usuário registra um compromisso pessoal, **Then** ele aparece com aparência claramente distinta das atividades de estudo.
4. **Given** uma atividade das 09:00 às 10:00 na segunda-feira, **When** o usuário tenta criar outra das 09:30 às 10:30 no mesmo dia, **Then** o sistema impede o salvamento e informa o conflito.
5. **Given** uma atividade existente, **When** o usuário a edita ou exclui, **Then** o calendário reflete a mudança imediatamente.
6. **Given** uma atividade com horário de término anterior ou igual ao de início, **When** o usuário tenta salvar, **Then** o sistema recusa e explica o problema.

---

### User Story 2 - Estudar com Pomodoro e tarefas (Priority: P2)

O usuário usa um temporizador Pomodoro (25 min de estudo / 5 min de descanso por padrão, personalizáveis), vinculado a tarefas de uma matéria, e o sistema contabiliza Pomodoros concluídos e tempo efetivamente estudado.

**Why this priority**: é a principal fonte de dados de dedicação ao estudo e o uso diário mais frequente.

**Independent Test**: criar uma tarefa com 2 Pomodoros estimados, rodar um ciclo de estudo completo (ou com duração reduzida), e verificar que o contador de Pomodoros e o tempo estudado aumentam.

**Acceptance Scenarios**:

1. **Given** a tela do Pomodoro, **When** o usuário a abre pela primeira vez, **Then** vê o temporizador com 25 min de estudo e 5 min de descanso.
2. **Given** o temporizador parado, **When** o usuário altera as durações de estudo e descanso, **Then** os novos valores passam a valer nos próximos ciclos e permanecem salvos.
3. **Given** o temporizador em andamento, **When** o usuário pausa, retoma ou reinicia, **Then** o tempo restante se comporta de acordo com cada ação.
4. **Given** uma matéria cadastrada, **When** o usuário cria uma tarefa informando matéria, descrição e quantidade estimada de Pomodoros, **Then** a tarefa aparece na lista de pendentes.
5. **Given** uma tarefa selecionada e um ciclo de estudo que chega ao fim, **When** o tempo termina, **Then** um Pomodoro é contabilizado para essa tarefa e matéria, e apenas a duração do ciclo de estudo é somada ao tempo estudado.
5a. **Given** um intervalo de descanso concluído ou em andamento, **When** o usuário consulta os totais, **Then** o tempo de descanso não é somado ao tempo estudado nem conta como Pomodoro.
5b. **Given** uma tarefa com 2 Pomodoros estimados e 2 já realizados, **When** o usuário conclui mais um ciclo de estudo nessa tarefa, **Then** o Pomodoro é contabilizado normalmente e a tarefa passa a mostrar 3 realizados de 2 estimados, sem bloqueio ou erro.
5c. **Given** um ciclo de estudo em andamento, **When** o navegador é fechado antes do fim do ciclo, **Then** ao reabrir o ciclo interrompido é descartado e não gera Pomodoro nem tempo estudado.
6. **Given** o temporizador em andamento, **When** o usuário navega para outra página da aplicação, **Then** o temporizador continua contando e fica visível/acessível ao voltar.
7. **Given** uma tarefa, **When** o usuário a edita, exclui ou marca como concluída, **Then** a lista é atualizada e o histórico de Pomodoros já registrados é preservado.

---

### User Story 3 - Registrar preparações e desempenho em questões (Priority: P3)

O usuário cadastra preparações (concurso, certificação, prova), define matérias específicas de cada uma e registra sessões de resolução de questões (data, respondidas e acertos; os erros são calculados), vendo o percentual de aproveitamento e o histórico.

**Why this priority**: acrescenta a dimensão de desempenho, separada da dedicação, mas depende menos do fluxo diário.

**Independent Test**: criar uma preparação com uma matéria própria, registrar duas sessões de questões em datas diferentes e verificar o percentual e o histórico por matéria e por preparação.

**Acceptance Scenarios**:

1. **Given** nenhuma preparação, **When** o usuário cria "Concurso X", **Then** ela aparece na lista e pode ser editada ou excluída.
2. **Given** uma preparação, **When** o usuário adiciona matérias a ela, **Then** essas matérias existem apenas nessa preparação, independentes das matérias do cronograma.
2a. **Given** uma matéria de preparação com sessões registradas, **When** o usuário a edita (por exemplo, renomeia), **Then** o novo nome passa a aparecer também no histórico dessa matéria.
2b. **Given** uma matéria de preparação com sessões registradas, **When** o usuário a exclui após confirmação, **Then** a matéria some da lista de seleção, mas as sessões de questões já registradas permanecem no histórico e nos indicadores, identificadas pelo nome da matéria.
2c. **Given** uma preparação com matérias e sessões registradas, **When** o usuário a exclui após confirmação, **Then** o histórico de questões dessa preparação permanece disponível e nos indicadores gerais, identificado pelo nome da preparação e da matéria.
3. **Given** uma matéria de uma preparação, **When** o usuário informa data, 50 questões respondidas e 35 acertos (sem informar erros), **Then** os erros são calculados automaticamente (15) e o aproveitamento exibido é 70%.
4. **Given** várias sessões registradas, **When** o usuário abre o histórico, **Then** vê as sessões em ordem cronológica por matéria e por preparação, com os percentuais.
5. **Given** dados inconsistentes (acertos maiores que questões respondidas, valores negativos), **When** o usuário tenta salvar, **Then** o sistema recusa e explica o problema.

---

### User Story 4 - Acompanhar o desempenho no dashboard (Priority: P4)

O usuário abre um dashboard com indicadores históricos por período (dia, semana, mês, ano), gráficos de evolução, distribuição de tempo por matéria e desempenho em questões, além do progresso atual das tarefas, que não depende do período. Dedicação e desempenho são apresentados separadamente.

**Why this priority**: consolida o valor dos dados das etapas anteriores; só faz sentido após existirem registros.

**Independent Test**: com Pomodoros e sessões de questões registrados, alternar entre os períodos e filtros e conferir que os números batem com os registros.

**Acceptance Scenarios**:

1. **Given** registros existentes, **When** o usuário seleciona o período diário, semanal, mensal ou anual, **Then** os indicadores históricos (Pomodoros concluídos, tempo efetivamente estudado, distribuição do tempo por matéria, questões respondidas, acertos, erros e aproveitamento) passam a refletir apenas o período atual desse tipo (hoje, semana, mês ou ano corrente).
1a. **Given** um filtro de período selecionado, **When** o usuário navega para o período anterior (e depois de volta ao atual), **Then** os indicadores e gráficos passam a refletir o período escolhido, e o período exibido fica identificado na tela. Ao exibir o período atual, não é possível avançar para um período futuro.
2. **Given** Pomodoros concluídos, **When** o usuário abre o dashboard, **Then** vê a quantidade de Pomodoros, o tempo efetivamente estudado e a distribuição do tempo por matéria.
3. **Given** tarefas pendentes e concluídas, **When** o usuário abre o dashboard, **Then** vê a quantidade atual de tarefas concluídas e pendentes.
3a. **Given** o progresso das tarefas exibido, **When** o usuário alterna entre os períodos diário, semanal, mensal e anual ou navega para períodos anteriores, **Then** o progresso das tarefas permanece inalterado, e só muda quando uma tarefa é cadastrada, concluída ou excluída.
4. **Given** sessões de questões, **When** o usuário filtra por preparação e/ou matéria, **Then** vê questões respondidas, acertos, erros e aproveitamento apenas desse recorte.
4a. **Given** duas sessões no período, uma com 10 questões e 9 acertos e outra com 90 questões e 45 acertos, **When** o usuário vê o aproveitamento consolidado, **Then** o valor exibido é 54% (54 acertos ÷ 100 respondidas), e não a média simples dos percentuais das sessões.
4c. **Given** sessões registradas de uma matéria de preparação ou de uma preparação já excluída, **When** o usuário abre os filtros de questões, **Then** essas matérias e preparações continuam disponíveis para filtro, identificadas pelos nomes que tinham na exclusão, e o recorte correspondente é exibido.
4b. **Given** um período ou filtro sem nenhuma questão registrada, **When** o dashboard é exibido, **Then** o aproveitamento aparece como "sem dados" (e não como 0%), e questões respondidas, acertos e erros aparecem como 0.
5. **Given** o dashboard, **When** o usuário o observa, **Then** os indicadores de dedicação (Pomodoros e tempo) e os de desempenho (questões) aparecem em áreas distintas, sem misturar métricas.
6. **Given** um novo registro feito em qualquer módulo, **When** o usuário volta ao dashboard, **Then** os indicadores já incluem esse registro sem ação manual.
7. **Given** nenhum registro no período, **When** o dashboard é exibido, **Then** mostra estado vazio claro em vez de erros ou valores enganosos.

---

### User Story 5 - Manter e levar os dados com segurança (Priority: P5)

O usuário tem os registros salvos automaticamente, preservados ao fechar o navegador, e pode exportar e importar um backup do progresso.

**Why this priority**: protege o investimento do usuário (Constituição, princípio V), mas o salvamento automático é transversal a todas as histórias, e o backup é um complemento.

**Independent Test**: criar dados, fechar e reabrir o navegador e verificar que tudo continua; exportar backup, limpar os dados e importar o arquivo para restaurar.

**Acceptance Scenarios**:

1. **Given** qualquer cadastro ou edição, **When** o usuário fecha e reabre o navegador, **Then** todos os registros continuam disponíveis sem ação de salvar.
2. **Given** dados cadastrados, **When** o usuário exporta o backup, **Then** obtém um arquivo contendo todo o seu progresso.
3. **Given** um arquivo de backup válido, **When** o usuário o importa, **Then** o sistema avisa que os dados atuais serão substituídos, pede confirmação e restaura o progresso.
4. **Given** um arquivo inválido ou corrompido, **When** o usuário tenta importar, **Then** o sistema recusa, informa o motivo e mantém os dados atuais intactos.
5. **Given** uma matéria ou tarefa com histórico de estudo, **When** o usuário a exclui, **Then** os Pomodoros e o tempo já registrados continuam contando nos indicadores históricos.

---

### Edge Cases

- Atividade que cruza a meia-noite (início maior que término): não é permitida; o usuário deve dividi-la em dois dias.
- Atividades que apenas se encostam (uma termina às 10:00 e outra começa às 10:00): não são conflito.
- Editar uma atividade sem alterar o horário não deve gerar conflito consigo mesma.
- Excluir uma matéria que tem atividades ou tarefas: o sistema avisa e pede confirmação; as atividades e as tarefas dessa matéria são removidas, o histórico de estudo é mantido.
- Dados salvos ilegíveis ou corrompidos ao abrir a aplicação: o conteúdo original é preservado, o salvamento automático fica bloqueado e o usuário é informado; nada é sobrescrito sem ação explícita.
- Aplicação aberta em mais de uma aba: se outra aba alterar os dados, a aba desatualizada deixa de salvar, informa o usuário e solicita o recarregamento, sem sobrescrever registros mais recentes.
- Excluir uma matéria ou tarefa com Pomodoros já registrados: os registros permanecem nos indicadores, identificados pelo nome da matéria no momento da exclusão.
- Renomear uma matéria ou mudar sua cor: o histórico passa a exibir o novo nome e a nova cor.
- Interromper um ciclo de estudo (reiniciar ou fechar o navegador antes do fim): não conta como Pomodoro concluído.
- Fechar o navegador com o temporizador em andamento: ao reabrir, o ciclo interrompido é descartado (sem Pomodoro nem tempo estudado) e o temporizador volta ao estado inicial.
- Concluir Pomodoros além da quantidade estimada de uma tarefa: permitido; a tarefa exibe realizados maiores que estimados e o excedente é contabilizado normalmente.
- Excluir uma matéria ou preparação de questões com sessões registradas: o histórico de questões é mantido e continua nos indicadores.
- Período do dashboard sem registros: indicadores históricos zerados e aproveitamento "sem dados", sem erros; o progresso das tarefas continua exibindo o estado atual.
- Navegação do dashboard: não é possível avançar além do período atual; o controle de avançar fica indisponível quando o período atual está sendo exibido.
- Valores inválidos de duração do Pomodoro (zero, negativo, vazio): recusados com mensagem.
- Importar backup quando já existem dados: exige confirmação explícita antes de substituir.
- Criar tarefa ou atividade sem nenhuma matéria cadastrada: o sistema orienta o usuário a cadastrar uma matéria primeiro.
- Nomes duplicados de matéria: não permitidos entre as matérias do cronograma; nomes de matérias de preparações são únicos dentro da mesma preparação.

## Requirements *(mandatory)*

### Functional Requirements

**Matérias**

- **FR-001**: O sistema MUST permitir cadastrar matérias com nome e cor de identificação.
- **FR-002**: O sistema MUST permitir editar e excluir matérias cadastradas.
- **FR-003**: O sistema MUST usar a cor da matéria para identificá-la visualmente no cronograma, nas tarefas e nos gráficos.

**Cronograma de estudos**

- **FR-004**: O sistema MUST exibir um calendário semanal de segunda-feira a domingo.
- **FR-005**: O sistema MUST permitir cadastrar, editar e excluir atividades de estudo por meio de um formulário com matéria, dia da semana, horário de início e horário de término.
- **FR-006**: O sistema MUST permitir cadastrar, editar e excluir compromissos pessoais (título, dia da semana, horário de início e término).
- **FR-007**: O sistema MUST diferenciar visualmente compromissos pessoais de atividades de estudo.
- **FR-008**: O sistema MUST impedir que duas entradas do cronograma (estudo ou pessoal) se sobreponham no mesmo dia, informando o usuário sobre o conflito.
- **FR-009**: O sistema MUST exigir que o horário de término seja posterior ao de início.

**Pomodoro**

- **FR-010**: O sistema MUST disponibilizar um temporizador com duração padrão de 25 minutos de estudo e 5 minutos de descanso.
- **FR-011**: O sistema MUST permitir personalizar as durações de estudo e de descanso e manter a configuração salva.
- **FR-012**: O sistema MUST permitir iniciar, pausar, retomar e reiniciar o temporizador.
- **FR-012a**: O sistema MUST pré-selecionar, no Pomodoro, a última matéria ou tarefa utilizada, quando disponível e ainda existente; o usuário pode trocar a seleção.
- **FR-013**: O sistema MUST manter o temporizador em funcionamento e visível enquanto o usuário navega entre as páginas da aplicação.
- **FR-014**: O sistema MUST permitir cadastrar tarefas por formulário, com matéria já cadastrada, descrição e quantidade estimada de Pomodoros.
- **FR-015**: O sistema MUST permitir editar, excluir e concluir tarefas.
- **FR-016**: O sistema MUST contabilizar automaticamente cada Pomodoro de estudo concluído e o tempo efetivamente estudado, associando-os à matéria e, quando houver, à tarefa selecionada.
- **FR-016a**: O sistema MUST contabilizar como tempo estudado somente a duração dos ciclos de estudo concluídos; intervalos de descanso MUST NOT ser somados ao tempo estudado nem contar como Pomodoro.
- **FR-016b**: O sistema MUST descartar ciclos de estudo incompletos, inclusive os interrompidos pelo fechamento do navegador, sem registrar Pomodoro nem tempo.
- **FR-016c**: O sistema MUST permitir que uma tarefa receba mais Pomodoros do que a quantidade estimada; a estimativa é apenas uma referência e MUST NOT bloquear o registro.

**Preparações e questões**

- **FR-017**: O sistema MUST permitir cadastrar, editar e excluir preparações (concursos, certificações, provas).
- **FR-018**: O sistema MUST permitir cadastrar, editar e excluir matérias específicas de cada preparação, independentes das matérias do cronograma.
- **FR-018a**: O sistema MUST preservar o histórico de sessões de questões ao excluir uma matéria de preparação ou uma preparação, mantendo-o nos indicadores e identificado pelos nomes da preparação e da matéria no momento da exclusão.
- **FR-019**: O sistema MUST permitir registrar, por matéria de preparação, uma sessão de questões com data, quantidade de questões respondidas e acertos; os erros MUST ser calculados automaticamente (respondidas − acertos) e não informados pelo usuário.
- **FR-020**: O sistema MUST calcular automaticamente o percentual de aproveitamento (acertos ÷ respondidas) e validar que os acertos não excedam as questões respondidas.
- **FR-021**: O sistema MUST disponibilizar o histórico de desempenho por matéria e por preparação.
- **FR-022**: O sistema MUST permitir editar e excluir sessões de questões registradas.

**Dashboard**

- **FR-023**: O sistema MUST permitir visualizar os indicadores históricos (Pomodoros concluídos, tempo efetivamente estudado, distribuição do tempo por matéria, questões respondidas, acertos, erros e aproveitamento) nos períodos diário, semanal, mensal e anual, exibindo por padrão o período atual.
- **FR-023a**: O sistema MUST permitir consultar o período atual e períodos anteriores em cada filtro (dia, semana, mês e ano), identificando claramente o período exibido e permitindo voltar ao período atual. O sistema MUST NOT permitir navegar para períodos futuros.
- **FR-024**: O sistema MUST apresentar gráficos de evolução temporal dos indicadores.
- **FR-025**: O sistema MUST exibir Pomodoros concluídos, tempo efetivamente estudado e distribuição do tempo por matéria.
- **FR-026**: O sistema MUST exibir o progresso atual das tarefas cadastradas (quantidade de concluídas e de pendentes). Esse indicador MUST NOT ser afetado pelo filtro de período nem pela navegação entre períodos.
- **FR-027**: O sistema MUST exibir questões respondidas, acertos, erros e percentual de aproveitamento, com filtro por preparação e por matéria. As opções de filtro MUST incluir matérias e preparações já excluídas que tenham sessões registradas, identificadas pelos nomes históricos.
- **FR-027a**: O sistema MUST calcular o aproveitamento consolidado como o total de acertos dividido pelo total de questões respondidas no recorte (período e filtros), e MUST NOT usar a média dos percentuais individuais das sessões.
- **FR-027b**: Quando o recorte não tiver nenhuma questão registrada, o sistema MUST exibir o aproveitamento como "sem dados" em vez de 0% ou de erro, mantendo os demais totais em 0.
- **FR-028**: O sistema MUST calcular os indicadores dinamicamente a partir dos registros do usuário, sem valores digitados à parte.
- **FR-029**: O sistema MUST manter separados os indicadores de dedicação aos estudos (Pomodoros e tempo) e os de desempenho nas questões.

**Persistência**

- **FR-030**: O sistema MUST salvar automaticamente todo registro do usuário, sem exigir ação de salvar.
- **FR-031**: O sistema MUST preservar os dados após o fechamento do navegador.
- **FR-031a**: Se os dados salvos estiverem ilegíveis ou corrompidos, o sistema MUST preservar o conteúdo original, bloquear o salvamento automático e informar o usuário. Ao recuperar por importação de backup, o sistema MUST copiar o conteúdo original para uma área de recuperação antes de substituí-lo; se a cópia falhar, MUST interromper a importação, manter os dados originais intactos e informar o usuário. O sistema MUST NOT excluir os dados originais para liberar espaço.
- **FR-031b**: O sistema MUST detectar alterações nos dados feitas por outra aba e MUST NOT permitir que uma aba desatualizada sobrescreva registros mais recentes; nesse caso, informa o usuário, solicita o recarregamento e desabilita as ações que modificam dados (inclusive a importação) até que a página seja recarregada. Com os dados ilegíveis (FR-031a), a importação de backup MUST permanecer acessível, por ser a forma de recuperação.
- **FR-032**: O sistema MUST permitir exportar todo o progresso para um arquivo de backup.
- **FR-033**: O sistema MUST permitir importar um arquivo de backup, validando-o e pedindo confirmação antes de substituir os dados atuais; um arquivo inválido MUST NOT alterar os dados existentes. O sistema MUST gravar os dados importados antes de atualizar o que o usuário vê; se a gravação falhar, os dados anteriores MUST ser preservados e o usuário informado.
- **FR-034**: O sistema MUST preservar o histórico de estudos (Pomodoros e tempo) ao editar ou excluir matérias e tarefas.
- **FR-035**: O sistema MUST pedir confirmação antes de excluir qualquer registro.

**Restrições**

- **FR-036**: O sistema MUST funcionar para um único usuário, sem autenticação, multiusuário ou integrações externas.
- **FR-037**: O sistema MUST ser utilizável em telas de computador e de celular, com navegação simples e intuitiva.

### Key Entities *(include if feature involves data)*

- **Matéria (cronograma)**: área de estudo do dia a dia. Atributos: nome, cor. Relaciona-se a atividades, tarefas e Pomodoros.
- **Atividade de estudo**: bloco no cronograma semanal. Atributos: matéria, dia da semana, início, término.
- **Compromisso pessoal**: bloco no cronograma que não é estudo. Atributos: título, dia da semana, início, término.
- **Tarefa**: item de estudo ligado a uma matéria. Atributos: descrição, Pomodoros estimados, situação (pendente/concluída), Pomodoros realizados.
- **Pomodoro concluído (registro de estudo)**: ciclo de estudo finalizado. Atributos: data/hora, duração efetiva, matéria, tarefa (opcional). Mantém o nome da matéria para preservar o histórico.
- **Configuração do Pomodoro**: duração de estudo e de descanso.
- **Preparação**: objetivo de prova. Atributos: nome, tipo (concurso, certificação, prova ou similar). Possui suas próprias matérias.
- **Matéria de preparação**: matéria pertencente a uma preparação, independente das matérias do cronograma. Atributo: nome.
- **Sessão de questões**: resolução de questões em uma data. Atributos: data, matéria de preparação, respondidas, acertos; erros e aproveitamento são derivados.
- **Backup**: arquivo único com todo o progresso, usado para exportar e importar.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: O usuário consegue cadastrar uma matéria e criar uma atividade no cronograma em menos de 1 minuto, sem consultar instruções.
- **SC-002**: 100% das tentativas de criar atividades ou compromissos com horário sobreposto são bloqueadas com mensagem explicativa.
- **SC-003**: O usuário consegue iniciar um ciclo Pomodoro em até 3 interações a partir da abertura da aplicação.
- **SC-004**: O temporizador permanece correto (desvio inferior a 2 segundos) após navegar entre todas as páginas durante um ciclo de 25 minutos.
- **SC-005**: O usuário consegue registrar uma sessão de questões em menos de 1 minuto, e o percentual de aproveitamento exibido corresponde ao cálculo correto em 100% dos casos.
- **SC-006**: 100% dos indicadores históricos do dashboard coincidem com a soma manual dos registros do período selecionado, atual ou anterior, e o aproveitamento consolidado coincide com total de acertos ÷ total de respondidas.
- **SC-007**: Após fechar e reabrir o navegador, 100% dos registros anteriores continuam disponíveis.
- **SC-008**: Um backup exportado e depois importado restaura 100% dos registros sem perda ou alteração.
- **SC-009**: Excluir uma matéria ou tarefa não reduz os totais históricos de Pomodoros e tempo estudado já registrados.
- **SC-010**: Todas as funcionalidades essenciais são utilizáveis em uma tela de celular e em uma de computador, sem rolagem horizontal nos formulários.
- **SC-011**: Todos os cenários de aceitação das histórias P1 a P5 passam em validação manual, conforme a Constituição.
- **SC-012**: O progresso das tarefas exibido no dashboard coincide em 100% dos casos com a contagem atual de tarefas concluídas e pendentes e permanece idêntico em todas as seleções de período.

## Assumptions

- O produto atende a um único usuário, em um único navegador/dispositivo; não há sincronização entre dispositivos (o backup é o meio de levar os dados).
- O cronograma é um modelo semanal recorrente, definido por dia da semana e horário, sem datas específicas e sem navegação entre semanas.
- Atividades e compromissos não cruzam a meia-noite e usam horários de 00:00 a 23:59.
- Conflito de horário vale para qualquer par de entradas do cronograma no mesmo dia, sejam de estudo ou pessoais.
- Um Pomodoro só conta como concluído quando um ciclo de estudo chega ao fim; ciclos interrompidos, inclusive por fechamento do navegador, são descartados. O tempo estudado é a soma das durações dos ciclos de estudo concluídos, sem o tempo de descanso.
- A quantidade estimada de Pomodoros de uma tarefa é apenas uma referência de planejamento e pode ser ultrapassada.
- O progresso das tarefas representa o estado atual das tarefas cadastradas e não é filtrado por período; os filtros de período valem somente para os indicadores históricos de Pomodoros, tempo estudado, distribuição por matéria e questões.
- Os períodos do dashboard são calendários (dia, semana de segunda a domingo, mês e ano); períodos anteriores são consultados navegando para trás, sem limite além dos dados existentes.
- O Pomodoro pode ser usado sem tarefa selecionada; nesse caso exige-se a escolha de uma matéria para contabilizar o tempo.
- Excluir uma matéria remove as atividades e as tarefas dessa matéria, mas mantém os registros de estudo já realizados, identificados pelo nome da matéria.
- Matérias de preparação são independentes das do cronograma e entram apenas nos indicadores de questões; não há vínculo automático entre os dois conjuntos.
- Notificações sonoras ou visuais ao fim do ciclo são desejáveis, mas não obrigatórias no MVP.
- Testes automatizados estão fora do escopo do MVP; a validação é manual (Constituição, princípio VI).
- Não há autenticação, multiusuário, integrações externas nem sincronização em nuvem no MVP.
