"use client";

import { Bell, Bird, CloudRain, Coffee, Flame, Play, Square, TreePine, Volume2, VolumeX, Waves, type LucideIcon } from "lucide-react";
import type { KeyboardEvent } from "react";
import { Switch } from "@/components/ui/Switch";
import { usePomodoro } from "@/context/PomodoroContext";
import { AMBIENT_SOUNDS, type AmbientChoice } from "@/lib/audio/preferences";

const ICONS: Record<AmbientChoice, LucideIcon> = {
  none: VolumeX,
  rain: CloudRain,
  forest: TreePine,
  ocean: Waves,
  fire: Flame,
  cafe: Coffee,
  birds: Bird,
};

const OPTIONS: { id: AmbientChoice; label: string }[] = [{ id: "none", label: "Nenhum" }, ...AMBIENT_SOUNDS];

function VolumeSlider({ label, value, disabled, onChange }: { label: string; value: number; disabled?: boolean; onChange: (v: number) => void }) {
  const percent = Math.round(value * 100);
  return (
    <div className="flex flex-1 items-center gap-2">
      <Volume2 size={16} className="shrink-0 text-muted" aria-hidden />
      <input
        type="range"
        className="range"
        min={0}
        max={100}
        step={5}
        value={percent}
        disabled={disabled}
        aria-label={label}
        aria-valuetext={`${percent}%`}
        onChange={(e) => onChange(Number(e.target.value) / 100)}
      />
      <span className="w-10 shrink-0 text-right text-xs tabular-nums text-muted">{percent}%</span>
    </div>
  );
}

/** Painel compacto de sons do Pomodoro: alerta de fim de ciclo e som ambiente. */
export function SoundPanel() {
  const { audio } = usePomodoro();
  const { preferences: prefs } = audio;

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (step === 0) return;
    event.preventDefault();
    const index = OPTIONS.findIndex((o) => o.id === prefs.ambient);
    const next = OPTIONS[(index + step + OPTIONS.length) % OPTIONS.length];
    audio.update({ ambient: next.id });
    event.currentTarget.querySelector<HTMLButtonElement>(`[data-sound="${next.id}"]`)?.focus();
  }

  return (
    <section className="card space-y-5" aria-labelledby="sound-title">
      <h2 id="sound-title" className="section-title flex items-center gap-2">
        <Volume2 size={18} aria-hidden /> Sons
      </h2>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium">Sino ao terminar o ciclo</span>
          <Switch label="Alerta sonoro de fim de ciclo" checked={prefs.bellEnabled} onChange={(bellEnabled) => audio.update({ bellEnabled })} />
        </div>
        <div className="flex items-center gap-3">
          <VolumeSlider label="Volume do alerta" value={prefs.bellVolume} disabled={!prefs.bellEnabled} onChange={(bellVolume) => audio.update({ bellVolume })} />
          <button type="button" className="btn" onClick={audio.testBell} disabled={!prefs.bellEnabled}>
            <Bell size={16} /> Testar
          </button>
        </div>
      </div>

      <div className="space-y-3 border-t border-border pt-5">
        <p className="label !mb-0">Som ambiente</p>
        <div role="radiogroup" aria-label="Som ambiente" className="grid grid-cols-4 gap-2" onKeyDown={onKeyDown}>
          {OPTIONS.map(({ id, label }) => {
            const Icon = ICONS[id];
            const selected = prefs.ambient === id;
            return (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={selected}
                tabIndex={selected ? 0 : -1}
                data-sound={id}
                className="choice"
                onClick={() => audio.update({ ambient: id })}
              >
                <Icon size={18} aria-hidden />
                {label}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-3">
          <VolumeSlider label="Volume do som ambiente" value={prefs.ambientVolume} disabled={prefs.ambient === "none"} onChange={(ambientVolume) => audio.update({ ambientVolume })} />
          <button type="button" className="btn" onClick={audio.togglePreview} disabled={prefs.ambient === "none"} aria-pressed={audio.previewing}>
            {audio.previewing ? <Square size={16} /> : <Play size={16} />}
            {audio.previewing ? "Parar" : "Ouvir"}
          </button>
        </div>
        <p className="text-xs text-muted">
          Toca durante o estudo, pausa com o Pomodoro e para ao terminar ou reiniciar o ciclo.
        </p>
        {audio.ambientBlocked && (
          <p className="feedback-warning" role="status">
            O navegador não conseguiu reproduzir o som ambiente. Toque em “Ouvir” ou inicie o ciclo novamente.
          </p>
        )}
      </div>
    </section>
  );
}
