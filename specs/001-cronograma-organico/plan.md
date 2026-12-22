# Implementation Plan: Cronograma Orgânico

**Branch**: `001-cronograma-organico` | **Date**: 2026-12-21 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/001-cronograma-organico/spec.md`

## Summary

Aplicação web de uso pessoal para planejar o cronograma semanal, estudar com Pomodoro e tarefas,
registrar desempenho em questões por preparação e acompanhar tudo em um dashboard. Tudo roda no
navegador: um único estado compartilhado (React Context) é carregado do LocalStorage antes de
qualquer salvamento e persistido automaticamente. O Pomodoro vive em um provider no layout raiz,
por isso continua ativo ao trocar de página. Indicadores históricos são funções puras calculadas sobre os
registros históricos. O build é exportação estática, pronta para a Vercel. Decisões em
[research.md](research.md).

## Technical Context

**Language/Version**: TypeScript (strict) sobre Node.js LTS

**Primary Dependencies**: Next.js (App Router), React, Tailwind CSS, Recharts, Lucide React

**Storage**: LocalStorage do navegador, uma única chave versionada; backup por arquivo JSON

**Testing**: Sem testes automatizados (fora do escopo do MVP); validação manual via [quickstart.md](quickstart.md)

**Target Platform**: Navegadores modernos (desktop e celular); site estático

**Project Type**: Aplicação web somente front-end (sem backend)

**Performance Goals**: Interações percebidas como instantâneas; temporizador com desvio < 2 s (SC-004)

**Constraints**: Sem backend, autenticação, banco externo ou integrações; exportação estática (`output: 'export'`); dados só no navegador

**Identidade visual**: design system *Organic Editorial* — fundo marfim, superfícies claras, navegação lateral em grafite, areia/taupe como apoio, verde oliva/terracota/âmbar como cores semânticas; títulos em Lora e interface em DM Sans (via `next/font`); tokens centralizados em `src/app/globals.css` e `src/lib/theme.ts`; movimento discreto (150–400 ms) respeitando `prefers-reduced-motion`. Detalhes em [docs/design-system.md](../../docs/design-system.md).

**Scale/Scope**: 1 usuário; 5 páginas; dezenas de matérias e alguns milhares de registros no máximo

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Princípio | Avaliação | Como o plano atende |
|-----------|-----------|---------------------|
| I. Clean Code | Passa | Pastas por responsabilidade, nomes em domínio (`schedule`, `stats`, `backup`), funções pequenas e puras |
| II. Simplicidade | Passa | Sem backend, sem libs de estado, formulário ou validação; rotas estáticas; sem rotas dinâmicas |
| III. Modularidade | Passa | `types`, `lib` (regras), `context` (estado/persistência), `components`, `app` (páginas) separados; `ui/` só com o que é reutilizado de fato |
| IV. Manutenibilidade | Passa | Dados versionados (`schemaVersion`) e regras centralizadas em `lib/`; páginas finas |
| V. Integridade dos Dados | Passa | Carregar antes de salvar, validação de backup antes de substituir, snapshots de nomes, confirmação antes de excluir |
| VI. Qualidade | Passa | Sem testes automatizados; roteiro manual em `quickstart.md` cobrindo os cenários de aceitação |

A stack foi definida pelo usuário para este plano; a Constituição não impõe tecnologia e não é
alterada. Pós-Fase 1: nenhuma violação, **Complexity Tracking** vazio.

## Project Structure

### Documentation (this feature)

```text
specs/001-cronograma-organico/
├── plan.md              # Este arquivo
├── research.md          # Fase 0
├── data-model.md        # Fase 1
├── quickstart.md        # Fase 1
├── contracts/
│   ├── backup-format.md # Formato e validação do arquivo de backup
│   └── routes.md        # Rotas e contrato de navegação da interface
└── tasks.md             # Fase 2 (/speckit-tasks, não criado aqui)
```

### Source Code (repository root)

O Next.js é inicializado no diretório atual durante a implementação, preservando `.specify/`,
`.claude/`, `specs/` e o repositório Git.

```text
next.config.ts               # output: 'export', images.unoptimized
src/
├── app/                     # Páginas (roteamento nativo)
│   ├── layout.tsx           # Providers, navegação lateral, mini-timer
│   ├── globals.css          # Design tokens Organic Editorial (cores, raios, sombras, movimento)
│   ├── page.tsx             # Dashboard
│   ├── materias/page.tsx
│   ├── cronograma/page.tsx
│   ├── pomodoro/page.tsx
│   └── preparacoes/page.tsx # Lista + detalhe na mesma página (sem rota dinâmica)
├── components/
│   ├── layout/              # Sidebar, MobileNav, MiniTimer
│   ├── ui/                  # Modal, ConfirmDialog, EmptyState, PageHeader
│   ├── subjects/            # SubjectList, SubjectForm
│   ├── schedule/            # WeekGrid, EntryForm
│   ├── pomodoro/            # TimerPanel, TimerSettings, TaskList, TaskForm
│   ├── preparations/        # PreparationList, PrepSubjectList, SessionForm, SessionHistory
│   └── dashboard/           # PeriodNav, StatCards, Charts (Recharts)
├── context/
│   ├── AppDataContext.tsx   # Estado persistido, ações, hidratação, autosave
│   └── PomodoroContext.tsx  # Temporizador em memória, vive no layout raiz
├── lib/                     # Regras de negócio puras (sem React)
│   ├── storage.ts           # Ler/gravar LocalStorage, aceita só schemaVersion 1, detecta dado ilegível e conflito
│   ├── backup.ts            # Exportar, validar e importar backup
│   ├── schedule.ts          # Conflito de horários, validação de horários
│   ├── periods.ts           # Intervalos dia/semana/mês/ano e navegação
│   ├── stats.ts             # Indicadores e séries dos gráficos
│   ├── names.ts             # Resolução de nome/cor (vivo ou snapshot)
│   └── time.ts              # Formatação e utilitários de data/hora
└── types/
    └── index.ts             # Tipos do domínio
```

**Structure Decision**: projeto único Next.js com `src/`. Páginas finas que compõem componentes;
regras puras em `lib/`; estado e persistência isolados em `context/`. Sem camada de repositório ou
serviços adicionais.

## Complexity Tracking

Sem violações da Constituição a justificar.
