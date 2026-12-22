# Contrato: arquivo de backup

Interface exposta ao usuário: **Exportar** gera um arquivo JSON; **Importar** lê um arquivo
JSON com o mesmo formato. Tipos e regras de cada campo estão em [../data-model.md](../data-model.md).

## Formato

- Nome sugerido: `cronograma-organico-backup-AAAA-MM-DD.json`
- Codificação UTF-8.

```json
{
  "app": "cronograma-organico",
  "schemaVersion": 1,
  "exportedAt": "2026-12-21T12:00:00.000Z",
  "data": {
    "subjects": [],
    "scheduleEntries": [],
    "tasks": [],
    "pomodoroSettings": { "studyMinutes": 25, "breakMinutes": 5 },
    "studyRecords": [],
    "preparations": [],
    "prepSubjects": [],
    "questionSessions": []
  }
}
```

## Regras de validação da importação

A importação só prossegue se **todas** as regras passarem. Qualquer falha cancela sem alterar os
dados atuais e mostra uma mensagem com o motivo (FR-033).

1. O arquivo é JSON válido e `app` = `"cronograma-organico"`.
2. `schemaVersion` é exatamente a versão suportada (hoje, 1). Qualquer outra versão é recusada; não há migração entre versões no MVP.
3. Todas as coleções de `data` existem e são listas; `pomodoroSettings` é um objeto.
4. Tipos, valores obrigatórios e limites de cada campo seguem o modelo de dados.
5. Ids são únicos dentro de cada coleção.
6. Referências obrigatórias existem: `scheduleEntries.subjectId` (quando `study`) →
   `subjects`; `tasks.subjectId` → `subjects`; `prepSubjects.preparationId` → `preparations`.
   Referências de histórico (`studyRecords.subjectId/taskId`, `questionSessions.*Id`) podem apontar
   para itens inexistentes, pois os snapshots preservam o histórico; os snapshots são obrigatórios.
7. Horários: `0 ≤ start < end ≤ 1439`; nenhuma sobreposição entre entradas do mesmo `weekday`.
8. Questões: `answered ≥ 1` e `0 ≤ correct ≤ answered`. Os erros não existem no arquivo; são derivados.
9. Pomodoro: durações inteiras ≥ 1.
10. Unicidade de nomes: matérias do cronograma e matérias dentro de cada preparação.

## Fluxo da interface

1. Usuário escolhe o arquivo.
2. O sistema valida; em caso de erro, exibe o motivo e encerra.
3. Em caso de sucesso, exibe um resumo (quantidade de matérias, atividades, tarefas, registros,
   preparações, sessões) e pede **confirmação explícita** de substituição dos dados atuais.
4. Confirmado, se os dados atuais estiverem ilegíveis, o conteúdo original é copiado para a área
   de recuperação antes de qualquer substituição. Se a cópia falhar, a importação é interrompida,
   os dados originais permanecem intactos e o usuário vê o motivo.
5. O novo estado é gravado no LocalStorage em uma única operação e só depois de a gravação ter
   sucesso o estado em memória é atualizado. Se a gravação falhar, os dados anteriores (em
   memória e no armazenamento) são preservados e o usuário vê o motivo.
6. Em nenhuma etapa algum dado é apagado para liberar espaço.
7. A importação fica indisponível enquanto a aplicação estiver em estado desatualizado (outra aba
   alterou os dados) e disponível em estado bloqueado (dados ilegíveis), onde é a saída de
   recuperação.
