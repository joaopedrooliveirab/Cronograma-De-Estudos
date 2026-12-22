"use client";

import { Pause, Play, RotateCcw } from "lucide-react";
import { TimerRing } from "@/components/pomodoro/TimerRing";
import { useAppData } from "@/context/AppDataContext";
import { usePomodoro } from "@/context/PomodoroContext";
import { COLOR } from "@/lib/theme";
import { formatClock } from "@/lib/time";

export function TimerPanel() {
  const { data } = useAppData();
  const timer = usePomodoro();
  const running = timer.status !== "idle";
  const study = timer.phase === "study";
  const progress = timer.totalMs > 0 ? 1 - timer.remainingMs / timer.totalMs : 0;
  const pendingTasks = data.tasks.filter((t) => t.status === "pending");
  const tasksOfSubject = pendingTasks.filter((t) => !timer.subject || t.subjectId === timer.subject.id);

  return (
    <div className="card flex flex-col items-center gap-6 py-8">
      <TimerRing progress={progress} color={study ? COLOR.accent : COLOR.success}>
        <span className={`chip ${study ? "bg-accent/15 text-accent" : "bg-success/15 text-success"}`}>
          {study ? "Estudo" : "Descanso"}
        </span>
        <div className="mt-2 text-5xl font-bold tabular-nums tracking-tight" role="timer" aria-live="off">
          {formatClock(timer.remainingMs)}
        </div>
        <p className="mt-1 max-w-[70%] truncate text-xs text-muted">
          {timer.status === "paused" ? "Pausado" : timer.task?.description ?? timer.subject?.name ?? "Sem matéria"}
        </p>
      </TimerRing>

      {timer.finished && timer.status === "idle" && (
        <p className="text-sm font-medium text-success" role="status">
          Ciclo concluído! {timer.phase === "break" ? "Hora do descanso." : "Pronto para estudar."}
        </p>
      )}

      <div className="flex flex-wrap justify-center gap-2">
        {timer.status === "idle" && (
          <button type="button" className="btn btn-primary" onClick={timer.start}>
            <Play size={16} /> Iniciar
          </button>
        )}
        {timer.status === "running" && (
          <button type="button" className="btn" onClick={timer.pause}>
            <Pause size={16} /> Pausar
          </button>
        )}
        {timer.status === "paused" && (
          <button type="button" className="btn btn-primary" onClick={timer.resume}>
            <Play size={16} /> Retomar
          </button>
        )}
        <button type="button" className="btn" onClick={timer.restart} disabled={!running}>
          <RotateCcw size={16} /> Reiniciar
        </button>
      </div>
      {timer.error && <p className="field-error" role="alert">{timer.error}</p>}

      <div className="grid w-full max-w-md gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="pomo-subject" className="label">Matéria</label>
          <select
            id="pomo-subject"
            className="input"
            disabled={running}
            value={timer.subject?.id ?? ""}
            onChange={(e) => timer.selectSubject(e.target.value || null)}
          >
            <option value="">Selecione…</option>
            {data.subjects.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="pomo-task" className="label">Tarefa (opcional)</label>
          <select
            id="pomo-task"
            className="input"
            disabled={running}
            value={timer.task?.id ?? ""}
            onChange={(e) => timer.selectTask(data.tasks.find((t) => t.id === e.target.value) ?? null)}
          >
            <option value="">Sem tarefa</option>
            {tasksOfSubject.map((t) => (
              <option key={t.id} value={t.id}>{t.description}</option>
            ))}
          </select>
        </div>
      </div>
      {data.subjects.length === 0 && (
        <p className="text-sm text-warning">Cadastre uma matéria na página Matérias para começar a estudar.</p>
      )}
    </div>
  );
}
