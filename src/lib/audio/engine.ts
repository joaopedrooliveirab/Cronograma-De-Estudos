import type { AmbientChoice } from "@/lib/audio/preferences";

/**
 * Motor de áudio do Pomodoro.
 *
 * - Sino de fim de ciclo: sintetizado na hora com a Web Audio API (nenhum arquivo).
 * - Sons ambientes: arquivos próprios em /audio/ambient, tocados em loop por um HTMLAudioElement.
 *
 * Política de reprodução automática: o AudioContext só é criado/retomado em resposta a um gesto
 * do usuário (`unlock`, chamado ao iniciar/retomar o ciclo ou testar o som). O fim do ciclo,
 * que acontece sem gesto, reutiliza esse contexto já liberado.
 */

export type AmbientMode = "play" | "pause" | "stop";

export interface AmbientCallbacks {
  onPlaying: () => void;
  onBlocked: () => void;
}

/** Parciais do sino: [razão da frequência, ganho, decaimento em segundos]. */
const BELL_PARTIALS: ReadonlyArray<readonly [number, number, number]> = [
  [1, 1, 2.6],
  [2.0, 0.45, 1.9],
  [2.76, 0.32, 1.4],
  [5.4, 0.14, 0.8],
  [8.93, 0.06, 0.5],
];
const BELL_FUNDAMENTAL_HZ = 587.33; // ré 5

const volumeCurve = (volume: number) => volume * volume; // percepção mais natural que linear

class AudioEngine {
  private context: AudioContext | null = null;
  private element: HTMLAudioElement | null = null;
  private currentSound: AmbientChoice = "none";

  /** Cria/retoma o AudioContext. Deve ser chamado dentro de um gesto do usuário. */
  unlock(): void {
    if (typeof window === "undefined") return;
    if (!this.context) {
      const Ctor =
        window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return;
      this.context = new Ctor();
    }
    if (this.context.state === "suspended") void this.context.resume().catch(() => undefined);
  }

  /** Toca um sino suave, uma única vez. Sem contexto liberado, não faz nada. */
  playBell(volume: number): void {
    const ctx = this.context;
    if (!ctx || volume <= 0) return;
    if (ctx.state === "suspended") void ctx.resume().catch(() => undefined);
    const now = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.value = volumeCurve(volume) * 0.45;
    const tone = ctx.createBiquadFilter();
    tone.type = "lowpass";
    tone.frequency.value = 5200;
    tone.connect(master).connect(ctx.destination);

    for (const [ratio, gain, decay] of BELL_PARTIALS) {
      const osc = ctx.createOscillator();
      const env = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = BELL_FUNDAMENTAL_HZ * ratio;
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(gain, now + 0.012); // ataque suave
      env.gain.setTargetAtTime(0, now + 0.012, decay / 4); // decaimento exponencial
      osc.connect(env).connect(tone);
      osc.start(now);
      osc.stop(now + decay + 0.5);
    }
  }

  /**
   * Alinha o som ambiente com o estado desejado.
   * play: toca em loop · pause: mantém a posição · stop: para e volta ao início.
   */
  syncAmbient(
    sound: AmbientChoice,
    volume: number,
    mode: AmbientMode,
    callbacks: AmbientCallbacks,
  ): void {
    if (typeof window === "undefined") return;

    if (sound === "none") {
      this.release();
      return;
    }
    if (!this.element) {
      this.element = new Audio();
      this.element.loop = true;
      this.element.preload = "none";
      this.element.addEventListener("error", () => callbacks.onBlocked());
    }
    const el = this.element;
    if (sound !== this.currentSound) {
      el.pause();
      el.src = `/audio/ambient/${sound}.wav`;
      this.currentSound = sound;
    }
    el.volume = Math.min(1, Math.max(0, volumeCurve(volume)));

    if (mode === "play") {
      if (!el.paused) return;
      el.play().then(callbacks.onPlaying).catch(callbacks.onBlocked);
    } else {
      el.pause();
      if (mode === "stop" && el.currentTime !== 0) el.currentTime = 0;
    }
  }

  private release(): void {
    if (!this.element) return;
    this.element.pause();
    this.element.removeAttribute("src");
    this.element.load();
    this.currentSound = "none";
  }
}

export const audioEngine = new AudioEngine();
