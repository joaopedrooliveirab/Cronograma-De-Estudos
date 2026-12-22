---

description: "Task list for Cronograma Orgânico MVP"
---

# Tasks: Cronograma Orgânico

**Input**: Design documents from `/specs/001-cronograma-organico/`

**Prerequisites**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md), [data-model.md](data-model.md), [contracts/](contracts/), [quickstart.md](quickstart.md)

**Tests**: Não há testes automatizados (fora do escopo do MVP, Constituição VI). A validação é manual, pelo [quickstart.md](quickstart.md), na fase final e no checkpoint de cada história.

**Organization**: Tarefas agrupadas por história de usuário. Caminhos seguem a estrutura de [plan.md](plan.md) (`src/` na raiz do repositório). Citações `data-model.md Entity.field` indicam o campo cujas restrições canônicas a tarefa implementa.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: pode rodar em paralelo (arquivos diferentes, sem dependência pendente)
- **[Story]**: história de usuário do spec.md (US1 a US5)

---

## Phase 1: Setup

**Purpose**: Inicializar o Next.js no diretório atual sem tocar nos artefatos do Spec Kit.

- [X] T001 Inicializar o Next.js (App Router, TypeScript, Tailwind CSS, diretório `src/`, alias `@/*`) no diretório raiz do projeto, sem criar subpasta nem executar `git init`. Antes, listar `.specify/`, `.claude/` e `specs/`; se `create-next-app` recusar o diretório, gerar o scaffold em pasta temporária fora do projeto e copiar apenas os arquivos do scaffold, sem sobrescrever esses diretórios. Depois, conferir que os três continuam intactos.
- [X] T002 Instalar `recharts` e `lucide-react` e configurar `next.config.ts` com `output: 'export'` e `images: { unoptimized: true }`; conferir que `npm run build` gera `out/`.
- [X] T003 [P] Definir os design tokens do *Organic Editorial* (cores marfim/grafite/ardósia/areia/taupe e semânticas oliva/terracota/âmbar, tipografia, raios, sombras e movimento — ver `docs/design-system.md`) como variáveis CSS e tokens do Tailwind em `src/app/globals.css`.

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Tipos, persistência, estado compartilhado e layout que todas as histórias usam.

**⚠️ CRITICAL**: Nenhuma história começa antes desta fase.

- [X] T004 [P] Declarar todos os tipos do domínio (`AppData` e entidades de [data-model.md](data-model.md)) em `src/types/index.ts`.
- [X] T005 [P] Implementar utilitários de tempo em `src/lib/time.ts`: geração de ids, conversão minutos↔`HH:MM`, chave de dia local `YYYY-MM-DD`, formatação de duração.
- [X] T006 [P] Implementar `src/lib/periods.ts`: intervalo `[início, fim)` para dia, semana (segunda a domingo), mês e ano; período anterior; próximo bloqueado quando o período exibido é o atual (FR-023, FR-023a).
- [X] T007 [P] Implementar `src/lib/names.ts`: resolução de nome e cor exibidos (entidade viva ou snapshot) para registros de estudo e sessões de questões.
- [X] T008 Implementar `src/lib/storage.ts`: ler e gravar `AppData` na chave versionada do LocalStorage (`schemaVersion` 1), valores padrão (`PomodoroSettings.studyMinutes` = 25, `PomodoroSettings.breakMinutes` = 5 conforme data-model.md), aceitar somente `schemaVersion` 1 (qualquer outra versão é tratada como dado ilegível; sem migração). Quando o dado salvo for ilegível, o conteúdo original MUST permanecer intocado e a leitura devolve um estado "bloqueado"; expor uma função de gravação segura para importação sobre dado ilegível: gravar a cópia do original na chave de recuperação (carimbada com data se a chave já existir), tratar exceções de gravação e conferir a cópia antes de gravar o novo estado; se a cópia ou a gravação falhar, não alterar a chave principal e devolver o erro. Nunca remover dados existentes para liberar espaço. Gravar somente se o texto atual do LocalStorage for igual ao último lido ou gravado; se diferir, devolver "desatualizado" sem gravar. Tratar falha de gravação (FR-030, FR-031, FR-031a, FR-031b).
- [X] T009 Implementar `src/context/AppDataContext.tsx` (Client Component, `useReducer`): carregar do LocalStorage na montagem, marcar `hydrated` e só então ativar o autosave (Princípio V). O provider expõe: (a) o estado e as ações de criar, editar e excluir de todas as entidades; (b) `replaceAll`, usada pela importação, que grava primeiro no LocalStorage e só atualiza o estado em memória após gravação bem-sucedida (em falha, preserva os dados anteriores e devolve o erro para o usuário ser informado); (c) os estados `storageBlocked` (dado ilegível, FR-031a) e `stale` (outra aba alterou os dados, detectado pelo evento `storage` e pela checagem antes de gravar, FR-031b), nos quais o autosave não grava; expor também um indicador único de "edição bloqueada" (`stale`) que os componentes usam para desabilitar ações que modificam dados. Renomear ou recolorir atualiza os snapshots do histórico; excluir uma matéria remove suas atividades e tarefas e mantém os registros históricos; excluir tarefa, matéria de preparação ou preparação mantém o histórico. Depende de T004, T005, T007, T008.
- [X] T010 [P] Criar componentes reutilizáveis mínimos em `src/components/ui/` (`Modal.tsx`, `ConfirmDialog.tsx`, `EmptyState.tsx`, `PageHeader.tsx`), apenas com o que as páginas já precisam (FR-035).
- [X] T011 Criar `src/components/layout/Sidebar.tsx` (navegação lateral no desktop, itens Dashboard, Matérias, Cronograma, Pomodoro, Preparações e seção Dados) e `src/components/layout/MobileNav.tsx` (barra inferior no celular) (FR-037). Depende de T003.
- [X] T012 Montar `src/app/layout.tsx` com `AppDataProvider`, navegação, área de conteúdo e estado de carregamento enquanto `hydrated` for falso; faixa de aviso fixa quando `storageBlocked` (dados preservados; as páginas ficam somente leitura/desabilitadas e o painel de Dados continua acessível como saída de recuperação) ou `stale` (botão para recarregar a página; todas as ações que modificam dados, incluindo a importação, ficam desabilitadas até o recarregamento) (FR-031a, FR-031b); criar placeholders das rotas `/`, `/materias`, `/cronograma`, `/pomodoro` e `/preparacoes` em `src/app/`. Depende de T009, T011.

**Checkpoint**: aplicação abre, navega entre as 5 rotas e persiste/recarrega um estado vazio sem erro.

---

## Phase 3: User Story 1 - Matérias e cronograma semanal (Priority: P1) 🎯 MVP

**Goal**: Cadastrar matérias e montar o cronograma semanal sem conflitos de horário.

**Independent Test**: [quickstart.md](quickstart.md), bloco "P1: Matérias e cronograma".

- [X] T013 [US1] Criar `src/components/subjects/SubjectForm.tsx` e `SubjectList.tsx` e a página `src/app/materias/page.tsx`: cadastrar, editar e excluir matérias com seletor de cor, nome único sem diferenciar maiúsculas (data-model.md `Subject.name`, `Subject.color`), confirmação de exclusão informando que atividades e tarefas da matéria serão removidas e o histórico mantido (FR-001, FR-002, FR-003, FR-035).
- [X] T014 [P] [US1] Implementar `src/lib/schedule.ts`: validação de horários e detecção de conflito por dia, ignorando a própria entrada na edição (data-model.md `ScheduleEntry.startMinutes`, `ScheduleEntry.endMinutes`, `ScheduleEntry.weekday`) (FR-008, FR-009).
- [X] T015 [US1] Criar `src/components/schedule/EntryForm.tsx`: formulário de atividade de estudo (matéria) e de compromisso pessoal (título), com dia da semana, início e término; mensagens de erro de horário e de conflito apontando a entrada conflitante; orientar o cadastro de matéria quando não houver nenhuma (data-model.md `ScheduleEntry.kind`, `ScheduleEntry.subjectId`, `ScheduleEntry.title`) (FR-005, FR-006). Depende de T014.
- [X] T016 [US1] Criar `src/components/schedule/WeekGrid.tsx` e a página `src/app/cronograma/page.tsx`: grade de segunda a domingo com linhas por hora, entradas posicionadas por início e duração, atividades na cor da matéria e compromissos pessoais com estilo distinto, editar e excluir ao selecionar uma entrada, rolagem horizontal apenas dentro do calendário no celular (FR-004, FR-007). Depende de T015.

**Checkpoint**: P1 completa e validável sozinha.

---

## Phase 4: User Story 2 - Pomodoro e tarefas (Priority: P2)

**Goal**: Estudar com temporizador contínuo entre páginas, vinculado a tarefas, contabilizando Pomodoros e tempo.

**Independent Test**: [quickstart.md](quickstart.md), bloco "P2: Pomodoro e tarefas".

- [X] T017 [US2] Implementar `src/context/PomodoroContext.tsx` (Client Component, estado em memória): fases estudo/descanso, iniciar, pausar, retomar e reiniciar, contagem por instante-alvo com atualização de 1 s, alvo (matéria e tarefa opcional) obrigatório antes de iniciar estudo; ao concluir um ciclo de estudo, gravar um registro de estudo via `AppDataContext` (data-model.md `StudyRecord.durationMinutes`; preencher também `StudyRecord.endedAt`, `StudyRecord.dateKey`, `StudyRecord.subjectId`, `StudyRecord.subjectName`, `StudyRecord.subjectColor` e `StudyRecord.taskId`; só estudo, nunca descanso); descanso não grava nada; ciclo incompleto é descartado; título da aba avisa o fim do ciclo; o alvo inicial é a última seleção em memória ou, se não houver, matéria e tarefa do registro de estudo mais recente, desde que ainda existam (FR-010, FR-012, FR-012a, FR-016, FR-016a, FR-016b). Depende de T009.
- [X] T018 [US2] Criar `src/components/layout/MiniTimer.tsx` e incluir `PomodoroProvider` e o mini-timer em `src/app/layout.tsx`, visível em todas as páginas enquanto houver ciclo em andamento ou pausado, com atalho para `/pomodoro` (FR-013). Depende de T017.
- [X] T019 [P] [US2] Criar `src/components/pomodoro/TimerSettings.tsx`: editar durações de estudo e descanso, recusando valores inválidos e salvando em `AppData` (data-model.md `PomodoroSettings.studyMinutes`, `PomodoroSettings.breakMinutes`) (FR-011).
- [X] T020 [US2] Criar `src/components/pomodoro/TaskForm.tsx` e `TaskList.tsx`: cadastrar, editar, excluir e concluir tarefas com matéria, descrição e Pomodoros estimados; exibir realizados (derivados dos registros de estudo) mesmo acima do estimado; cada tarefa identificada visualmente pela cor da sua matéria (FR-003); seleção da tarefa como alvo do temporizador (data-model.md `Task.subjectId`, `Task.description`, `Task.estimatedPomodoros`, `Task.status`) (FR-014, FR-015, FR-016c).
- [X] T021 [US2] Criar `src/components/pomodoro/TimerPanel.tsx` e a página `src/app/pomodoro/page.tsx` compondo painel do temporizador, configurações e tarefas, exibindo a matéria ou tarefa pré-selecionada e permitindo trocá-la (FR-012a). Depende de T017, T019, T020.

**Checkpoint**: P2 completa; ciclo concluído gera registro e o temporizador sobrevive à navegação.

---

## Phase 5: User Story 3 - Preparações e registro de questões (Priority: P3)

**Goal**: Cadastrar preparações e suas matérias, registrar sessões de questões e consultar o histórico.

**Independent Test**: [quickstart.md](quickstart.md), bloco "P3: Preparações e questões".

- [X] T022 [US3] Criar `src/components/preparations/PreparationList.tsx` e `PrepSubjectList.tsx`: cadastrar, editar e excluir preparações e suas matérias, nome único dentro da preparação, confirmação de exclusão informando que o histórico de questões é mantido (data-model.md `Preparation.name`, `Preparation.kind`, `PrepSubject.name`, `PrepSubject.preparationId`) (FR-017, FR-018, FR-018a, FR-035).
- [X] T023 [US3] Criar `src/components/preparations/SessionForm.tsx`: registrar e editar sessão informando somente data, matéria de preparação, respondidas e acertos; erros e aproveitamento são calculados e exibidos, nunca digitados nem armazenados; validar que acertos não excedam respondidas (data-model.md `QuestionSession.date`, `QuestionSession.answered`, `QuestionSession.correct`); preencher os campos históricos `QuestionSession.prepSubjectId`, `QuestionSession.prepSubjectName`, `QuestionSession.preparationId` e `QuestionSession.preparationName` (FR-019, FR-020, FR-022).
- [X] T024 [US3] Criar `src/components/preparations/SessionHistory.tsx` e a página `src/app/preparacoes/page.tsx` (lista, detalhe por estado na mesma página, formulário de sessão e histórico cronológico por matéria e por preparação, com excluir sessão) (FR-021, FR-022). Depende de T022, T023.

**Checkpoint**: P3 completa; excluir matéria ou preparação mantém as sessões no histórico.

---

## Phase 6: User Story 4 - Dashboard e análise de desempenho (Priority: P4)

**Goal**: Indicadores históricos por período, gráficos e progresso atual das tarefas.

**Independent Test**: [quickstart.md](quickstart.md), bloco "P4: Dashboard".

- [X] T025 [P] [US4] Implementar `src/lib/stats.ts`: indicadores históricos filtrados por intervalo (Pomodoros, tempo estudado, distribuição por matéria, questões, acertos, erros), erros derivados (`Σanswered − Σcorrect`), aproveitamento consolidado `Σcorrect / Σanswered` ou `null` sem questões, filtro por preparação e matéria e opções de filtro montadas a partir das entidades existentes mais os identificadores e nomes históricos das sessões (inclusive de itens excluídos), séries por hora/dia/mês, e contagem atual de tarefas concluídas e pendentes sem filtro de período (FR-025 a FR-029).
- [X] T026 [P] [US4] Criar `src/components/dashboard/PeriodNav.tsx`: seletor dia/semana/mês/ano, rótulo do período exibido, anterior, atual e próximo desabilitado no período atual (FR-023, FR-023a).
- [X] T027 [US4] Criar `src/components/dashboard/StatCards.tsx` e `Charts.tsx` (Recharts, Client Components): blocos separados de dedicação e de questões, distribuição por matéria com as cores das matérias, evolução temporal, "sem dados" no aproveitamento sem questões, estados vazios, e bloco de progresso das tarefas independente do período (FR-024, FR-026, FR-027b, FR-029). Depende de T025.
- [X] T028 [US4] Montar `src/app/page.tsx` com `PeriodNav`, filtros de preparação e matéria para questões (listando também itens excluídos pelos nomes históricos), `StatCards` e `Charts`, recalculando com `useMemo` a partir dos registros (FR-027, FR-028). Depende de T026, T027.

**Checkpoint**: números do dashboard batem com os registros; progresso das tarefas não muda ao trocar de período.

---

## Phase 7: User Story 5 - Backup e integridade dos dados (Priority: P5)

**Goal**: Exportar e importar o progresso com validação completa. Salvamento automático e persistência já vêm da Fase 2 (FR-030, FR-031).

**Independent Test**: [quickstart.md](quickstart.md), bloco "P5: Persistência e backup".

- [X] T029 [US5] Implementar `src/lib/backup.ts` conforme [contracts/backup-format.md](contracts/backup-format.md): exportar o envelope (`app`, `schemaVersion`, `exportedAt`, `data`) e validar importação com as 10 regras (envelope, `schemaVersion` exatamente 1, tipos e restrições de todos os campos de [data-model.md](data-model.md), ids únicos, referências, horários sem sobreposição reutilizando `src/lib/schedule.ts` da T014, `QuestionSession.correct` ≤ `QuestionSession.answered`), retornando erros com motivo e nunca alterando dados (FR-032, FR-033). Depende de T014.
- [X] T030 [US5] Criar `src/components/layout/DataPanel.tsx` (aberto pela seção Dados do menu): botão de exportar com arquivo `cronograma-organico-backup-AAAA-MM-DD.json`, escolha de arquivo para importar, exibição do motivo em caso de erro, resumo e confirmação explícita antes de chamar `replaceAll`; o botão de importar fica desabilitado em `stale`; a importação grava antes de atualizar a memória e, se falhar, preserva os dados anteriores e exibe o motivo (FR-033); quando o estado for `storageBlocked`, o painel permanece acessível e esta é a saída de recuperação (usa a gravação segura da T008: o conteúdo ilegível vai para a chave de recuperação antes da substituição; se isso falhar, a importação é interrompida, os dados originais ficam intactos e o motivo é exibido, FR-031a). Integrar ao `Sidebar` e ao `MobileNav`. Depende de T029.

**Checkpoint**: exportar, limpar o armazenamento e importar restaura tudo; arquivo inválido não altera nada.

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: Qualidade final e validação manual dos cenários de aceitação.

- [X] T031 [P] Revisar responsividade e identidade visual de todas as páginas (largura de celular e de desktop, sem rolagem horizontal nos formulários, identidade Organic Editorial consistente) (FR-037, SC-010).
- [X] T032 [P] Revisar nomes, remover código morto e duplicação, e garantir que regras de negócio estejam em `src/lib/` e não nas páginas (Princípios I a IV).
- [X] T033 Executar `npm run build`, corrigir erros de tipo e de lint, e servir `out/` para confirmar a exportação estática pronta para a Vercel.
- [X] T034 Executar o roteiro completo de [quickstart.md](quickstart.md) (blocos P1 a P5 e responsividade), registrar o resultado de cada passo e corrigir falhas até que todos os cenários de aceitação passem (SC-011).

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (1)** → **Foundational (2)** → histórias → **Polish (8)**.
- **US1 (P1)**: depende só da Fase 2. É o MVP.
- **US2 (P2)**: depende da Fase 2 e usa matérias de US1 (testar com ao menos uma matéria cadastrada).
- **US3 (P3)**: depende só da Fase 2.
- **US4 (P4)**: depende da Fase 2; só exibe algo útil com dados de US2 e US3.
- **US5 (P5)**: depende da Fase 2 e da T014 (a T029 reutiliza a regra de sobreposição de horários); deve ser feita após as demais entidades existirem, para o backup validar o modelo completo.

### Dentro de cada história

Regras puras em `src/lib/` → componentes → página. Tarefas sem [P] na mesma fase alteram arquivos em comum ou dependem da anterior.

### Parallel Opportunities

- Fase 2: T004, T005, T006, T007 e T010 em paralelo.
- US1: T014 em paralelo com T013.
- US2: T019 em paralelo com T017.
- US4: T025 e T026 em paralelo.
- US1, US2 e US3 podem andar em paralelo após a Fase 2, se houver mais de uma pessoa.

---

## Implementation Strategy

### MVP First

1. Fases 1 e 2.
2. US1 (matérias e cronograma) → validar com o quickstart P1.
3. US2 (Pomodoro) → validar P2, que já dá uso diário.

### Incremental Delivery

US3 → US4 → US5, validando cada checkpoint com o bloco correspondente do quickstart. Ao final, Polish e a validação completa (T034).

---

## Cobertura dos requisitos

| Requisitos | Tarefas |
|------------|---------|
| FR-001 a FR-003 | T013 |
| FR-004 a FR-009 | T014, T015, T016 |
| FR-010 a FR-016c, FR-012a | T017, T018, T019, T020, T021 |
| FR-017 a FR-022, FR-018a | T022, T023, T024 |
| FR-023 a FR-029, FR-023a, FR-027a/b | T006, T025, T026, T027, T028 |
| FR-030, FR-031, FR-031a, FR-031b | T008, T009, T012, T030 |
| FR-032, FR-033 | T029, T030 |
| FR-034 | T007, T009 |
| FR-035 | T010, T013, T022 |
| FR-036, FR-037 | T001 a T003 (sem backend, autenticação ou integrações), T011, T031 |

## Notes

- Não executar `git init` nem alterar `.specify/`, `.claude/` e `specs/`; o repositório Git será tratado pelo usuário.
- Sem testes automatizados; qualquer validação é manual (T034).
- Fazer commit após cada tarefa ou grupo lógico, se o usuário usar Git.
