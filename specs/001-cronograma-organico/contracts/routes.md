# Contrato: rotas e navegação

A aplicação não expõe API. O contrato de interface são as rotas estáticas e o comportamento
comum entre elas.

| Rota | Página | Módulo do spec | Conteúdo principal |
|------|--------|----------------|--------------------|
| `/` | Dashboard | 5 | Seletor de período (dia/semana/mês/ano) com navegação anterior/próximo/atual; indicadores de dedicação; indicadores de questões com filtros; gráficos |
| `/materias` | Matérias | 1 | Lista, criação, edição e exclusão de matérias (nome e cor) |
| `/cronograma` | Cronograma | 2 | Grade semanal segunda a domingo; formulário de atividade/compromisso; aviso de conflito |
| `/pomodoro` | Pomodoro | 3 | Temporizador, configuração de durações, formulário e lista de tarefas |
| `/preparacoes` | Preparações | 4 | Lista de preparações; detalhe com matérias de preparação, formulário de sessão e histórico |

Backup (exportar/importar) fica acessível por uma seção de **Dados** no menu lateral, aberta em um
painel/modal na própria página atual, sem rota própria (módulo 6). O contrato do arquivo está em
[backup-format.md](backup-format.md).

## Comportamento comum

- **Navegação**: barra lateral fixa no desktop; barra inferior no celular. A rota ativa é
  destacada.
- **Mini-timer**: visível em todas as páginas enquanto houver ciclo em andamento ou pausado
  (FR-013), com atalho para `/pomodoro`.
- **Carregamento**: enquanto os dados do LocalStorage não foram lidos, as páginas exibem um estado
  de carregamento e nenhuma gravação ocorre.
- **Exclusões**: sempre pedem confirmação, informando o que será removido e o que será mantido
  (FR-035).
- **Erros de formulário**: mensagem junto ao campo; conflito de horário aponta a entrada que
  conflita.
- **Estados vazios**: cada lista e gráfico mostra uma mensagem orientando o próximo passo (por
  exemplo, cadastrar uma matéria primeiro).
