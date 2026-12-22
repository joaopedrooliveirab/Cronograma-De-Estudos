# Data Model: Cronograma Orgânico

Todo o estado persistido é um único objeto `AppData`, gravado no LocalStorage e usado como
conteúdo do backup. Ids são strings únicas geradas no cliente. Horários são minutos desde 00:00
(0–1439). Datas de dia são `YYYY-MM-DD` no fuso local; instantes são ISO 8601.

```text
AppData
├── schemaVersion: 1
├── subjects: Subject[]
├── scheduleEntries: ScheduleEntry[]
├── tasks: Task[]
├── pomodoroSettings: PomodoroSettings
├── studyRecords: StudyRecord[]
├── preparations: Preparation[]
├── prepSubjects: PrepSubject[]
└── questionSessions: QuestionSession[]
```

## Entidades

### Subject (matéria do cronograma)

| Campo | Tipo | Regra |
|-------|------|-------|
| id | string | único |
| name | string | obrigatório, único (sem diferenciar maiúsculas) entre matérias (FR-001) |
| color | string | cor em hexadecimal `#RRGGBB` |

### ScheduleEntry (atividade de estudo ou compromisso pessoal)

| Campo | Tipo | Regra |
|-------|------|-------|
| id | string | único |
| kind | `"study"` \| `"personal"` | diferencia visualmente (FR-007) |
| subjectId | string | obrigatório se `kind = study`; deve existir |
| title | string | obrigatório se `kind = personal` |
| weekday | 0–6 | 0 = segunda … 6 = domingo |
| startMinutes | inteiro | 0–1439 |
| endMinutes | inteiro | > `startMinutes`, ≤ 1439 (FR-009); não cruza a meia-noite |

**Regra de conflito (FR-008)**: duas entradas no mesmo `weekday` conflitam se
`a.start < b.end` e `b.start < a.end`. Encostar (`a.end = b.start`) não conflita. Na edição, a
própria entrada é ignorada.

**Exclusão de matéria**: remove as entradas `study` da matéria (após confirmação); histórico de
estudo é mantido.

### Task (tarefa do Pomodoro)

| Campo | Tipo | Regra |
|-------|------|-------|
| id | string | único |
| subjectId | string | obrigatório; deve existir |
| description | string | obrigatório |
| estimatedPomodoros | inteiro | ≥ 1; apenas referência, pode ser ultrapassada (FR-016c) |
| status | `"pending"` \| `"done"` | |
| createdAt | ISO | |

**Derivado**: Pomodoros realizados = quantidade de `StudyRecord` com `taskId` da tarefa (não
armazenado, evita divergência).

**Exclusão de matéria**: as tarefas da matéria são excluídas junto (após confirmação). Os
registros de estudo permanecem.

### PomodoroSettings

| Campo | Tipo | Regra |
|-------|------|-------|
| studyMinutes | inteiro | ≥ 1, padrão 25 |
| breakMinutes | inteiro | ≥ 1, padrão 5 |

### StudyRecord (Pomodoro concluído)

| Campo | Tipo | Regra |
|-------|------|-------|
| id | string | único |
| endedAt | ISO | instante do fim do ciclo |
| dateKey | string | `YYYY-MM-DD` local derivado de `endedAt` |
| durationMinutes | inteiro | duração do ciclo de estudo concluído (nunca descanso) |
| subjectId | string | id da matéria de origem (pode não existir mais) |
| subjectName | string | snapshot do nome |
| subjectColor | string | snapshot da cor |
| taskId | string \| null | tarefa vinculada, se houver (pode não existir mais) |

**Transições**: criado somente quando um ciclo de estudo chega ao fim. Nunca editado pelo usuário;
apenas os snapshots de `subjectName`/`subjectColor` acompanham renomeações e mudanças de cor.

### Preparation

| Campo | Tipo | Regra |
|-------|------|-------|
| id | string | único |
| name | string | obrigatório |
| kind | `"concurso"` \| `"certificacao"` \| `"prova"` \| `"outro"` | |

### PrepSubject (matéria de preparação)

| Campo | Tipo | Regra |
|-------|------|-------|
| id | string | único |
| preparationId | string | deve existir |
| name | string | obrigatório, único dentro da preparação |

### QuestionSession

| Campo | Tipo | Regra |
|-------|------|-------|
| id | string | único |
| date | `YYYY-MM-DD` | obrigatório |
| prepSubjectId | string | id de origem (pode não existir mais) |
| prepSubjectName | string | snapshot |
| preparationId | string | id de origem (pode não existir mais) |
| preparationName | string | snapshot |
| answered | inteiro | ≥ 1 |
| correct | inteiro | ≥ 0 e ≤ `answered` (FR-020) |

**Derivado** (não armazenado): erros = `answered − correct`; aproveitamento da sessão =
`correct / answered`. O usuário informa apenas `answered` e `correct` (FR-019).

**Exclusões**: excluir matéria de preparação ou preparação não remove sessões (FR-018a). Excluir
uma preparação remove suas matérias de preparação da lista; as sessões mantêm os snapshots.
Renomear atualiza os snapshots das sessões correspondentes.

## Estado em memória (não persistido)

`PomodoroTimer`: `phase` (`study` | `break`), `status` (`idle` | `running` | `paused`),
`endsAt`, `remainingMs`, alvo selecionado (`subjectId` e `taskId` opcional). Ao fechar o
navegador, o ciclo em andamento é descartado (FR-016b).

## Indicadores derivados (`lib/stats.ts`)

Todos calculados sob demanda, sem armazenamento próprio (FR-028). Os indicadores históricos
(dedicação e questões) usam o intervalo do período selecionado; o progresso das tarefas não:

- **Dedicação** (FR-025, FR-029): Pomodoros = contagem de `StudyRecord`; tempo estudado = soma de
  `durationMinutes`; distribuição por matéria agrupada por `subjectId` com nome/cor resolvidos.
- **Tarefas** (FR-026): contagem atual de `status = done` e `status = pending`, sem filtro de
  período.
- **Questões** (FR-027): soma de `answered` e `correct`, com erros = `Σanswered − Σcorrect`,
  filtrada por preparação e/ou matéria; aproveitamento = `Σcorrect / Σanswered` ou `null`
  ("sem dados"). As opções de filtro vêm das preparações e matérias existentes mais as
  encontradas nas sessões por `preparationId`/`preparationName` e
  `prepSubjectId`/`prepSubjectName` (inclusive as já excluídas) (FR-027).
- **Séries**: baldes por hora (dia), dia (semana/mês) ou mês (ano).
