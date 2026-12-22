# Quickstart: validação manual

Sem testes automatizados no MVP (Constituição, princípio VI). Este roteiro valida as histórias do
[spec.md](spec.md) executando a aplicação.

## Pré-requisitos

- Node.js LTS e npm.
- Dependências instaladas (`npm install`) após a inicialização do Next.js na implementação.

## Executar

```bash
npm run dev      # desenvolvimento em http://localhost:3000
npm run build    # gera o site estático em out/ (output: 'export')
```

Para validar o export, sirva a pasta `out/` com qualquer servidor estático e repita o roteiro.
Para o Pomodoro, use durações curtas (1 min de estudo, 1 min de descanso) em vez de 25 min.

## Roteiro

Cada bloco cobre os cenários de aceitação da história indicada. Marque o resultado em cada passo.

### P1: Matérias e cronograma (cenários 1–6)

1. Criar matérias "Direito" e "Matemática" com cores diferentes; editar uma; tentar nome repetido.
2. Criar atividade de estudo (seg 09:00–10:00) e compromisso pessoal (ter 14:00–15:00); conferir
   posição, cor e diferença visual.
3. Criar atividade seg 09:30–10:30: deve ser bloqueada com aviso de conflito. Criar seg
   10:00–11:00: deve ser aceita.
4. Salvar com término ≤ início: deve ser recusado. Editar e excluir uma atividade.
5. Excluir uma matéria que tem atividades e tarefas: o aviso informa a remoção delas; após
   confirmar, atividades e tarefas somem e o histórico de estudo permanece.

### P2: Pomodoro e tarefas (cenários 1–7, 5a–5c)

1. Abrir `/pomodoro` pela primeira vez: 25/5. Alterar para 1/1 e recarregar a página: valores
   mantidos.
2. Criar tarefa (matéria, descrição, 2 Pomodoros); a tarefa mostra a cor da matéria. Iniciar,
   pausar, retomar e reiniciar. Ao reabrir `/pomodoro` depois de estudar, a última matéria/tarefa
   usada já vem selecionada (e pode ser trocada).
3. Durante um ciclo, navegar para outras páginas: o mini-timer segue contando; ao voltar, o tempo
   está correto.
4. Concluir um ciclo de estudo: contador e tempo estudado sobem. Concluir o descanso: nada muda
   nos totais.
5. Concluir 3 ciclos na tarefa de 2 estimados: sem bloqueio, exibe 3 de 2.
6. Iniciar um ciclo e fechar o navegador antes do fim; reabrir: nada foi registrado.
7. Editar, concluir e excluir tarefa: Pomodoros já registrados permanecem no dashboard.

### P3: Preparações e questões (cenários 1–5, 2a–2c)

1. Criar preparação; adicionar matérias de preparação (independentes das matérias do cronograma).
2. Registrar sessão informando só respondidas e acertos (50/35): o formulário não pede erros; erros
   = 15 e aproveitamento 70% são calculados. Tentar acertos > respondidas: recusado.
3. Renomear matéria de preparação: histórico mostra o novo nome. Excluir matéria e depois a
   preparação: sessões continuam no histórico e no dashboard.

### P4: Dashboard (cenários 1–7, 1a, 3a, 4a, 4b)

1. Alternar dia/semana/mês/ano; navegar para períodos anteriores e voltar; confirmar que "próximo"
   fica indisponível no período atual.
2. Registrar sessões 10/9 e 90/45 no mesmo período: aproveitamento consolidado 54%.
3. Período sem questões: "sem dados" no aproveitamento e zeros nos totais.
4. Filtrar questões por preparação e matéria, inclusive por uma matéria ou preparação já excluída
   (aparece nos filtros com o nome histórico). Confirmar blocos separados de dedicação e questões.
5. Conferir manualmente alguns totais históricos com os registros criados.
6. Com tarefas concluídas e pendentes, alternar entre dia/semana/mês/ano e navegar para períodos
   anteriores: o progresso das tarefas não muda. Concluir ou excluir uma tarefa: só então
   o progresso muda.

### P5: Persistência e backup (cenários 1–5)

1. Fechar e reabrir o navegador: todos os dados presentes; abrir a aplicação com dados existentes
   não os apaga.
2. Exportar backup. Limpar o armazenamento do site (ferramentas do navegador) e importar o
   arquivo: tudo restaurado, após confirmação.
3. Importar um arquivo inválido (texto qualquer, JSON de outro formato, ou backup editado com
   `correct > answered`, ou `schemaVersion` diferente de 1): recusado com motivo, dados atuais intactos.
4. Excluir matéria e tarefa com histórico: totais históricos não diminuem.
5. Dados ilegíveis: nas ferramentas do navegador, trocar o valor da chave `cronograma-organico:v1`
   por texto qualquer e recarregar. Deve aparecer o aviso, nada é salvo e o valor original continua
   na chave. Importar um backup válido restaura o uso, e o conteúdo antigo fica na chave de
   recuperação. Se a cópia de recuperação não puder ser gravada (por exemplo, armazenamento
   cheio), a importação é interrompida com aviso e o conteúdo original continua na chave
   principal; nada é apagado.
6. Duas abas: abrir a aplicação em duas abas, criar uma matéria na primeira e, sem recarregar,
   tentar criar outra na segunda. A segunda deve avisar e pedir recarregamento, com as ações que
   modificam dados (inclusive importar) desabilitadas até recarregar, e a matéria da primeira não
   pode ser perdida.
7. Em dados ilegíveis (passo 5), conferir que o painel de Dados continua acessível e que as demais
   páginas não permitem alterações.
8. Importação com falha de gravação (armazenamento cheio): os dados anteriores continuam visíveis
   e salvos, e o usuário vê o motivo.

### Responsividade e identidade visual (SC-010)

- Repetir os fluxos principais em largura de celular e de desktop: sem rolagem horizontal nos
  formulários; navegação lateral no desktop e inferior no celular.
- Conferir a identidade *Organic Editorial* ([docs/design-system.md](../../docs/design-system.md)) em
  todas as páginas: fundo marfim, navegação em grafite, títulos serifados (Lora), cores
  semânticas (oliva, terracota, âmbar) e foco visível ao navegar pelo teclado.

## Resultado esperado

Todos os passos passam (SC-011). Falhas são registradas e corrigidas antes de considerar a
funcionalidade concluída.
