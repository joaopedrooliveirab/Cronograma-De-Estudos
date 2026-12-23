# Áudio do Pomodoro

O Pomodoro tem dois recursos sonoros, configuráveis no painel **Sons** da página `/pomodoro`:
um **sino** ao terminar cada ciclo e um **som ambiente** opcional para o estudo. O painel segue
o [Design System Organic Editorial](design-system.md) (componentes `Switch`, `.choice`, `.range`,
`.btn`, ícones Lucide).

## Comportamento

### Sino de fim de ciclo
- Toca ao terminar um ciclo de estudo **e** ao terminar um descanso.
- Pode ser ativado/desativado (padrão: **ativado**), tem volume (padrão 70 %) e botão **Testar**.
- Toca **uma única vez** por finalização: cada ciclo recebe um identificador e o sino só toca se
  esse ciclo ainda não tiver tocado. Reiniciar um ciclo **não** toca o sino.

### Som ambiente
- Opções: **Chuva, Floresta, Oceano, Lareira, Cafeteria, Pássaros** — ou **Nenhum** (padrão).
- Toca **em loop durante o ciclo de estudo** em andamento. Não toca no descanso.
- **Pausa** quando o Pomodoro é pausado (mantém a posição) e continua ao retomar.
- **Para** (e volta ao início) ao terminar ou reiniciar o ciclo.
- Volume próprio (padrão 40 %). Botão **Ouvir/Parar** para pré-escutar fora de um ciclo; a
  pré-escuta também para ao terminar ou reiniciar um ciclo.
- Trocar de página não interrompe o som: o áudio vive no `PomodoroProvider`, assim como o
  temporizador, e o mini-timer continua visível.

## Preferências e backup

As preferências ficam em uma chave própria do LocalStorage, `cronograma-organico:audio:v1`,
**separada** dos dados do usuário (`cronograma-organico:v1`):

```json
{ "bellEnabled": true, "bellVolume": 0.7, "ambient": "none", "ambientVolume": 0.4 }
```

- São ajustes do dispositivo, não registros de estudo; por isso **não entram no backup**. O formato
  do backup (`schemaVersion` 1), a validação e a importação ficam intactos, e backups antigos
  continuam compatíveis.
- A leitura é tolerante: valor ausente, ilegível ou fora do intervalo cai nos padrões/limites, sem
  apagar nada. Se o armazenamento estiver cheio ou bloqueado, a mudança vale só na sessão.
- Duas abas sincronizam as preferências pelo evento `storage`.

## Implementação

| Arquivo | Papel |
|---|---|
| `src/lib/audio/preferences.ts` | Lista de sons, padrões, validação, armazenamento observável e `useAudioPreferences` |
| `src/lib/audio/engine.ts` | Motor: sino (Web Audio API) e som ambiente (`HTMLAudioElement`) |
| `src/context/PomodoroContext.tsx` | Liga o áudio ao ciclo: sino único, pausa/parada do ambiente, objeto `audio` do contexto |
| `src/components/pomodoro/SoundPanel.tsx` | Painel de configurações |
| `src/components/ui/Switch.tsx` | Interruptor acessível reutilizável |
| `scripts/generate-ambient-audio.mjs` | Gera os arquivos de `public/audio/ambient/` |

- **Sino — Web Audio API.** Sintetizado na hora: cinco parciais senoidais (fundamental ré 5,
  587 Hz) com ataque de 12 ms e decaimento exponencial de ~2,6 s, filtro passa-baixa suave.
  O volume usa curva quadrática (percepção mais natural).
- **Som ambiente — HTML Audio API.** Um `HTMLAudioElement` com `loop`, `preload="none"` (nada é
  baixado até o primeiro uso) e `volume`. A troca de som reaproveita o mesmo elemento.
- **Reprodução automática.** O `AudioContext` só é criado/retomado dentro de um gesto do usuário
  (clicar em Iniciar, Retomar, Testar ou Ouvir). O fim do ciclo, que ocorre sem gesto, usa esse
  contexto já liberado. Se o navegador bloquear ou falhar ao tocar o ambiente, o painel avisa e
  basta tocar em **Ouvir** ou iniciar o ciclo de novo.
- **Estado.** `previewing` (pré-escuta) e `ambientBlocked` ficam no provider; as preferências vêm
  de `useSyncExternalStore`, então não há efeito que copie estado.

## Origem e licença dos áudios

**Nenhum recurso de terceiros é usado.** O sino é gerado em tempo de execução. Os seis arquivos
`public/audio/ambient/*.wav` (WAV mono, 16 kHz, 16 bits, 20 s, ~640 KB cada, ~3,7 MB no total) foram
**sintetizados do zero** por `scripts/generate-ambient-audio.mjs` a partir de ruído filtrado e
eventos aleatórios (gotas, estalos, cantos, vozes, louça). A geração é determinística (semente
fixa) e a emenda do fim com o início usa fusão equipotente, sem estalo no loop. São obra própria do
projeto, sem gravações nem amostras de outros produtos.

Para regenerar ou ajustar: `node scripts/generate-ambient-audio.mjs`.

## Limitações conhecidas

- Os sons são sintéticos: lembram o ambiente, mas não têm o realismo de uma gravação de campo.
  Trocar por gravações próprias ou com licença adequada exige só substituir os `.wav` (mantendo os
  nomes) ou `.mp3/.ogg` e ajustar o caminho em `engine.ts`.
- O loop de 20 s pode ser notado em sons esparsos (pássaros, cafeteria).
- No iOS/Safari o volume do `HTMLAudioElement` é controlado pelo sistema; o controle deslizante do
  ambiente não tem efeito ali (o do sino, que usa Web Audio, tem).
- Se a aba ficar em segundo plano, o navegador pode atrasar o temporizador em alguns segundos; o
  sino toca quando o fim é detectado.

## Validação manual

1. Painel com sino ativo, ambiente **Nenhum**; **Testar** toca um sino.
2. Escolher **Chuva** não toca sozinho; **Ouvir** toca em loop; **Parar** interrompe.
3. Iniciar o estudo com Chuva: toca; **Pausar** pausa; **Retomar** continua; navegar para outras
   páginas mantém o som; **Reiniciar** para e não toca sino.
4. Concluir um estudo: um sino e o ambiente para. No descanso o ambiente não toca; ao concluí-lo,
   um sino.
5. Desativar o sino: o fim do ciclo fica em silêncio.
6. Recarregar: preferências mantidas. Exportar backup: sem campos de áudio; importar não altera
   as preferências.
