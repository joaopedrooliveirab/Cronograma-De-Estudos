# Design System — Organic Editorial

Identidade visual do Cronograma Orgânico: orgânica, editorial, sóbria e minimalista. Fundo claro em
marfim, navegação lateral em grafite, superfícies claras e acentos terrosos.

> **Fonte única dos valores visuais:** [`src/app/globals.css`](../src/app/globals.css) (CSS) e
> [`src/lib/theme.ts`](../src/lib/theme.ts) (gráficos e cores de matéria). Componentes não devem
> repetir valores — use os tokens e as classes abaixo.

## 1. Fundamentos

### Paleta de marca

| Token | Hex | Uso |
|---|---|---|
| `--graphite` | `#2E2E33` | Texto principal, navegação lateral, botão primário |
| `--slate` | `#4B4E57` | Acento: item ativo da navegação, links, anel do Pomodoro, linha de evolução |
| `--sand` | `#CBBBA0` | Bordas de campos, marcas decorativas, texto secundário sobre grafite |
| `--ivory` | `#F3EFE6` | Fundo da aplicação, texto sobre grafite |
| `--taupe` | `#8B7E6A` | Barras do gráfico de tempo, marcadores de seção, borda de compromisso pessoal |

Derivadas: `--paper #FBF9F4` (cards e campos), `--sand-soft #E8E0CF` (superfície secundária e
trilhas), `--line #DDD4C2` (bordas sutis), `--graphite-hover #3A3B41` (hover na navegação).

### Cores semânticas

| Significado | Token | Hex | Contraste sobre papel |
|---|---|---|---|
| Sucesso | `--olive` / `success` | `#5C6B2F` | 5,5:1 |
| Erro | `--terracotta` / `danger` | `#A8452E` | 5,6:1 |
| Alerta | `--amber` / `warning` | `#855700` | 5,9:1 |
| Texto secundário | `--muted-ink` / `muted` | `#66635B` | 5,7:1 |

Regras: texto ≥ 4,5:1 e gráficos/elementos de interface ≥ 3:1. Texto taupe **não** é usado
(3,8:1); o taupe só aparece em elementos gráficos. Cor nunca é o único sinal: erros e alertas
sempre trazem texto.

### Tipografia

- **Títulos:** Lora (serifada), via `next/font/google` → `font-display`. Classes `.page-title`
  (3xl) e `.section-title` (lg); `.section-heading` acrescenta o marcador taupe à esquerda.
- **Interface e texto:** DM Sans → `font-sans` (padrão do `body`).
- **Números** (indicadores, temporizador, percentuais): DM Sans com `tabular-nums`; `.stat-value`
  (3xl, peso 600). O temporizador usa 5xl.
- **Rótulos de campo:** `.label` (xs, peso 500, espaçamento amplo).
- Hierarquia: página (3xl serif) › seção (lg serif) › card (base serif) › corpo (sm) › apoio (xs).

### Espaçamento

Escala padrão do Tailwind, com estas convenções: conteúdo da página `px-4` (celular) / `px-10`
(desktop); padding de card `p-5`; espaço entre blocos de página `space-y-8`, entre cards `gap-4`,
entre campos `space-y-4`. Largura da navegação: `--sidebar-width` (15 rem).

### Raios e sombras

| Token | Valor | Uso |
|---|---|---|
| `rounded-tag` | 0,375 rem | Blocos do cronograma, abas de período |
| `rounded-control` | 0,625 rem | Botões, campos, linhas de lista, mensagens |
| `rounded-card` | 1 rem | Cards, modais, estados vazios |
| `rounded-full` | — | Chips, barras de progresso, marcadores |
| `shadow-card` | sutil | Cards em repouso |
| `shadow-pop` | média | Hover de card interativo, tooltips, mini-timer |
| `shadow-modal` | ampla | Modais |

## 2. Componentes

Classes em `@layer components` (`globals.css`). Todos têm foco visível global
(`:focus-visible`, contorno ardósia; areia sobre superfícies escuras via `data-surface="dark"`).

| Componente | Classe(s) | Estados |
|---|---|---|
| Botão secundário | `.btn` | hover: fundo areia suave · pressionado: leve redução + fundo areia · desabilitado: 50 % |
| Botão primário | `.btn .btn-primary` | grafite; hover: ardósia · pressionado: grafite |
| Botão de perigo | `.btn .btn-danger` | texto terracota; hover: fundo terracota 10 % |
| Botão de ícone | `.btn-icon` | hover: fundo areia suave; sempre com `aria-label` |
| Campo / seletor | `.input` + `.label` | hover: borda taupe · foco: borda ardósia + anel · desabilitado |
| Card | `.card` | repouso com `shadow-card` |
| Card interativo | `.card .card-interactive` | hover: sobe 2 px, sombra `pop`, borda areia |
| Chip | `.chip` | rótulos curtos (tipo de preparação, fase do Pomodoro) |
| Mensagens | `.feedback-success` `.feedback-warning` `.field-error` | fundo tingido + borda + texto semântico |
| Progresso linear | `.progress` + `.progress-bar` | largura animada em 400 ms; `role="progressbar"` |
| Progresso circular | `TimerRing` | arco ardósia (estudo) / oliva (descanso) |
| Tabela | `.data-table` | linha com hover; cabeçalho `muted` |
| Estado vazio | `EmptyState` | cartão tracejado com orientação |
| Modal | `Modal` / `ConfirmDialog` | fundo grafite 45 %, folha inferior no celular, `Esc` fecha |
| Navegação | `Sidebar` / `MobileNav` | grafite; ativo em ardósia com texto marfim |
| Interruptor | `Switch` | `role="switch"`; ligado em grafite, desligado em areia suave; 150 ms |
| Escolha única | `.choice` (em `role="radiogroup"`) | selecionada em grafite; setas do teclado trocam a opção |
| Controle deslizante | `.range` | cor de acento ardósia; sempre com `aria-label` e valor em texto |
| Painel de sons | `SoundPanel` | ver [audio.md](audio.md) |

Gráficos (Recharts): barras de tempo em taupe, acertos em oliva, erros em terracota, evolução em
ardósia, grade `--line`, tooltips em papel. Distribuição por matéria usa a cor da própria matéria.

Cores de matéria: paleta de sete tons em `SUBJECT_COLORS` (`theme.ts`); o texto sobre o bloco é
escolhido por `readableTextOn` para garantir contraste.

## 3. Movimento

| Elemento | Duração | Token |
|---|---|---|
| Botões (hover, pressionado) | 150 ms | `--dur-button` |
| Cards interativos | 200 ms | `--dur-card` |
| Modais e formulários | 250 ms | `--dur-overlay` (`.animate-overlay`, `.animate-modal`) |
| Entrada do conteúdo da página | 250 ms | `--dur-page` (`.animate-page`, reiniciada a cada rota) |
| Gráficos e barras de progresso | 400 ms | `--dur-chart` / `CHART_ANIMATION_MS` |
| Anel do Pomodoro | 1 s linear | acompanha a contagem, 1 passo por segundo |

Curva padrão: `cubic-bezier(0.22, 1, 0.36, 1)` (`ease-standard`).

Diretrizes: movimento só para dar feedback ou orientar; nada em laço infinito, sem brilhos ou
neon. Com `prefers-reduced-motion: reduce`, todas as animações e transições são reduzidas a ~0 ms
(regra global) e os gráficos desligam a animação (`usePrefersReducedMotion`). Animações de entrada
usam `fill-mode: backwards` — `forwards`/`both` com `transform` deixam o contêiner como referência
de elementos `fixed` e quebram os modais.

## 4. Diretrizes de uso

1. **Não escreva valores visuais soltos** (hex, `rgb`, `px` de raio, `shadow-*` ad hoc, durações
   numéricas). Acrescente ou reutilize um token.
2. **Cor semântica só para o significado:** verde = acerto/sucesso, terracota = erro/exclusão,
   âmbar = atenção. Elementos neutros usam grafite, ardósia, areia ou taupe.
3. **Um botão primário por contexto** (ação principal da tela ou do modal).
4. **Hierarquia:** título serifado e curto; descrições em `text-muted`; números em destaque.
5. **Estados vazios** explicam o que fazer a seguir e oferecem a ação.
6. **Acessibilidade:** foco visível sempre, rótulos em todos os campos, `aria-label` em botões de
   ícone, `role="progressbar"`/`timer`/`alert` nos indicadores e mensagens.
7. **Responsividade:** navegação lateral a partir de `md`; barra inferior grafite no celular;
   modais viram folha inferior; grades colapsam para uma coluna.
8. Para estender: novo token em `:root` → expor em `@theme inline` → usar via utilidade Tailwind.
