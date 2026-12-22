# Research: Cronograma Orgânico

A stack veio definida pelo usuário, então não há "NEEDS CLARIFICATION" de tecnologia. Este
documento registra as decisões de projeto que a stack deixa em aberto.

## 1. Exportação estática e rotas

- **Decision**: `output: 'export'` no `next.config`, `images.unoptimized: true`. Cinco rotas fixas
  (`/`, `/materias`, `/cronograma`, `/pomodoro`, `/preparacoes`). Detalhe de preparação na mesma
  página, por estado (sem `/preparacoes/[id]`).
- **Rationale**: ids são criados em tempo de execução e não podem ser pré-gerados; rotas
  dinâmicas exigiriam `generateStaticParams` sem sentido aqui. A Vercel serve o export estático
  sem configuração extra.
- **Alternatives**: rota dinâmica com fallback (incompatível com export); query string
  (desnecessária para o MVP).

## 2. Estado compartilhado e persistência

- **Decision**: `AppDataContext` com `useReducer` guarda todos os dados do usuário. Na primeira
  montagem (efeito no cliente) lê o LocalStorage e define `hydrated = true`. O autosave só roda
  quando `hydrated` é verdadeiro. Antes disso a interface mostra um estado de carregamento.
- **Rationale**: evita sobrescrever dados salvos com o estado inicial vazio (Princípio V) e evita
  divergência de hidratação entre servidor e cliente (o servidor não tem LocalStorage).
- **Storage**: uma única chave (`cronograma-organico:v1`) com o objeto `AppData` completo, que é
  também o formato do backup. Gravação por `JSON.stringify`; falhas (cota cheia, modo privado)
  geram aviso visível ao usuário, sem perder o estado em memória.
- **Dados ilegíveis (FR-031a)**: se a leitura falhar (JSON inválido, estrutura inválida ou
  `schemaVersion` diferente de 1), o conteúdo original permanece intocado na chave, o estado
  `storageBlocked` impede qualquer autosave e uma faixa de aviso informa o usuário. A única saída é
  importar um backup. Sequência da importação sobre dado ilegível: (1) validar o backup; (2) ler o
  texto original; (3) gravar a cópia na chave de recuperação (`cronograma-organico:v1:recovery`),
  tratando exceções de gravação (cota cheia, modo privado); (4) só se a cópia foi gravada e
  confere com o original, gravar o novo estado. Se (3) ou (4) falhar, a importação é interrompida,
  o original permanece intacto na chave principal e o usuário é informado do motivo. Nenhum dado é
  apagado para liberar espaço, nem o original nem uma recuperação anterior (a nova cópia usa uma
  chave com carimbo de data se a chave de recuperação já estiver ocupada).
- **Acessibilidade em `storageBlocked`**: o painel de Dados (importar/exportar) permanece
  acessível; as demais páginas ficam em modo somente leitura/desabilitado, pois nada seria salvo.
- **Importação comum (FR-033)**: `replaceAll` grava primeiro no LocalStorage e só atualiza o estado
  em memória depois de a gravação ter sucesso; em caso de falha, o estado e o armazenamento
  anteriores são preservados e o usuário é informado.
- **Várias abas (FR-031b)**: o provider guarda o texto bruto da última leitura/gravação. Antes de
  cada gravação compara com o valor atual do LocalStorage; se diferir, entra em estado `stale`,
  não grava e mostra um aviso com botão de recarregar. O evento `storage` (outras abas) aciona o
  mesmo estado imediatamente. Em `stale`, todas as ações que modificam dados, inclusive a importação,
  ficam desabilitadas até o recarregamento (não há edição que seria perdida). Não há mesclagem de
  dados: a aba desatualizada só recarrega.
- **Alternatives**: uma chave por entidade (consistência entre chaves mais difícil); Zustand/Redux
  (dependência desnecessária); IndexedDB (complexidade sem necessidade nesta escala).

## 3. Pomodoro que sobrevive à navegação

- **Decision**: `PomodoroContext` montado no `layout.tsx` raiz (que não desmonta entre rotas do
  App Router). O estado do temporizador fica em memória; o tempo restante é calculado a partir de
  um instante-alvo (`endsAt`) e `Date.now()`, atualizado por `setInterval` de 1 s. Um `MiniTimer`
  no layout mostra o tempo em todas as páginas.
- **Rationale**: contagem por instante-alvo não deriva quando a aba está em segundo plano e o
  navegador reduz a frequência dos timers (SC-004). Manter em memória cumpre a regra do spec de
  descartar ciclos interrompidos pelo fechamento do navegador (FR-016b).
- **Fim de ciclo**: ao terminar um ciclo de estudo, grava um registro de estudo (Pomodoro
  concluído) em `AppDataContext` e passa para o descanso, parado e pronto para iniciar. Ao terminar
  o descanso, volta ao estudo, parado. Nada é gravado para o descanso (FR-016a). O usuário escolhe
  matéria (ou tarefa) antes de iniciar um ciclo de estudo.
- **Pré-seleção (FR-012a)**: ao abrir o Pomodoro, o alvo vem da última seleção em memória ou, se
  não houver, da matéria e tarefa do `StudyRecord` mais recente, desde que ainda existam. Nada
  novo é persistido.
- **Reiniciar**: volta o ciclo atual ao início, sem gravar registro.
- **Aviso de fim de ciclo**: alteração do título da aba. Som e notificações ficam fora do MVP.
- **Alternatives**: persistir o ciclo em andamento (contraria o spec); Web Worker (complexidade
  desnecessária).

## 4. Preservação de histórico

- **Decision**: registros de estudo e sessões de questões guardam o id da entidade de origem e
  um *snapshot* de nome (e cor, no caso das matérias do cronograma). `lib/names.ts` resolve o
  nome exibido: se a entidade existe, usa o nome atual; senão, usa o snapshot. Ao renomear ou
  recolorir, a ação do contexto atualiza também os snapshots dos registros daquela entidade.
- **Rationale**: atende "renomear atualiza o histórico" e "excluir mantém o histórico com o nome
  do momento" (FR-018a, FR-034) sem soft-delete nem tabelas auxiliares.
- **Alternatives**: marcar como arquivado (entidades "fantasmas" nas listas); cascata de exclusão
  (perderia histórico).

## 5. Cálculo dos indicadores

- **Decision**: `lib/periods.ts` converte (tipo de período + data de referência) em um intervalo
  `[início, fim)` de calendário (semana de segunda a domingo) e dá "anterior"/"próximo". O "próximo"
  é bloqueado quando o período exibido é o atual (FR-023a). `lib/stats.ts` filtra os registros
  históricos (estudo e questões) pelo intervalo e calcula tudo sob demanda com `useMemo`.
- **Aproveitamento consolidado**: soma de acertos ÷ soma de respondidas do recorte; sem questões
  retorna `null`, exibido como "sem dados" (FR-027a/b). Nos gráficos, baldes sem questões ficam
  sem ponto, em vez de 0%.
- **Séries de evolução**: dia → por hora; semana e mês → por dia; ano → por mês.
- **Progresso das tarefas**: estado atual das tarefas cadastradas (contagem de `done` e `pending`),
  independente do período selecionado (FR-026). O filtro de período se aplica somente a Pomodoros,
  tempo estudado, distribuição por matéria e questões. Não há data de conclusão armazenada, pois
  nenhum indicador precisa dela.
- **Datas**: chaves de dia no fuso local (`YYYY-MM-DD`); instantes em ISO 8601. Sem biblioteca de
  datas.
- **Alternatives**: indicadores pré-computados e salvos (risco de inconsistência, contraria
  FR-028); date-fns/dayjs (dependência evitável para este escopo).

## 6. Validação e importação de backup

- **Decision**: validador manual em `lib/backup.ts`, sem biblioteca de esquema. Valida envelope
  (`app`, `schemaVersion`), tipos e intervalos de cada campo, unicidade de ids, referências
  (atividades → matérias, tarefas → matérias, matérias de preparação → preparações, sessões →
  matéria de preparação existente ou snapshot válido), horários (término > início, sem
  sobreposição por dia) e `0 ≤ acertos ≤ respondidas` (os erros são derivados e não constam do arquivo). O contrato está em
  [contracts/backup-format.md](contracts/backup-format.md).
- **Versão**: só `schemaVersion` 1 é aceito; qualquer outra versão é rejeitada. Não há sistema de
  migração no MVP (nenhuma segunda versão existe).
- **Fluxo**: ler arquivo → validar tudo → mostrar resumo e pedir confirmação → substituir o estado
  em uma única ação. Qualquer falha cancela sem tocar nos dados (FR-033).
- **Alternatives**: Zod (boa opção, mas dependência extra para um único esquema); importação
  parcial/mesclada (fora do escopo).

## 7. Interface e identidade visual

- **Decision**: design system próprio *Organic Editorial* ([docs/design-system.md](../../docs/design-system.md)),
  com tema claro: fundo marfim, superfícies claras, navegação lateral em grafite, areia e taupe
  como apoio, e verde oliva, terracota e âmbar como cores semânticas (sucesso, erro, alerta).
  Tokens (cores, tipografia, raios, sombras e movimento) definidos como variáveis CSS em
  `globals.css` e mapeados no Tailwind. Títulos em Lora e interface em DM Sans, via `next/font`
  (sem nova dependência). Navegação lateral fixa no desktop e barra inferior no celular. Ícones
  Lucide. Cores das matérias escolhidas pelo usuário em um seletor de cor.
- **Rationale**: identidade consistente por tokens centralizados; sistema de design próprio e
  documentado, sem biblioteca externa de componentes. Movimento discreto, com suporte a
  `prefers-reduced-motion`.
- **Calendário semanal**: grade de 7 colunas (segunda a domingo) com linhas por hora; entradas
  posicionadas por horário de início e duração. No celular, rolagem horizontal da grade dentro do
  próprio calendário (os formulários não rolam na horizontal, SC-010). Compromissos pessoais usam
  estilo tracejado e neutro; atividades de estudo usam a cor da matéria.
- **Gráficos (Recharts)**: barras para tempo estudado e Pomodoros por período, rosca/barras para
  distribuição por matéria, linha para aproveitamento. Sempre com rótulos e tooltip, em Client
  Components.

## 8. Inicialização do Next.js no diretório atual

- **Decision**: executar `create-next-app` em `.` com TypeScript, Tailwind, App Router, diretório
  `src/` e alias `@/*`, sem inicializar Git novamente. Se a ferramenta recusar o diretório por
  conflito, gerar em uma pasta temporária (fora do projeto) e copiar apenas os arquivos do
  scaffold, sem sobrescrever `.specify/`, `.claude/`, `specs/` nem o Git.
- **Rationale**: o spec exige não criar projeto aninhado nem sobrescrever artefatos do Spec Kit.
- **Nota**: no momento deste plano, o diretório não contém repositório Git (`.git`). Ele não é
  criado nem alterado pelo plano; a decisão de iniciar o Git fica com o usuário.
