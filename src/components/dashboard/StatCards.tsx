import { formatDuration, formatPercent } from "@/lib/time";
import type { QuestionStats, StudyStats } from "@/lib/stats";

function Stat({ label, value, hint, tone = "" }: { label: string; value: string | number; hint?: string; tone?: string }) {
  return (
    <div className="card">
      <p className="text-xs font-medium tracking-wide text-muted">{label}</p>
      <p className={`mt-2 text-3xl font-bold tabular-nums tracking-tight ${tone}`}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function StudyCards({ stats }: { stats: StudyStats }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Stat label="Pomodoros concluídos" value={stats.pomodoros} tone="text-accent" />
      <Stat label="Tempo estudado" value={formatDuration(stats.minutes)} tone="text-blue" hint="Sem o tempo de descanso" />
    </div>
  );
}

export function QuestionCards({ stats }: { stats: QuestionStats }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <Stat label="Respondidas" value={stats.answered} />
      <Stat label="Acertos" value={stats.correct} tone="text-success" />
      <Stat label="Erros" value={stats.wrong} tone="text-danger" />
      <Stat label="Aproveitamento" value={formatPercent(stats.rate)} tone="text-cyan" />
    </div>
  );
}

export function TaskProgressCard({ done, pending }: { done: number; pending: number }) {
  const total = done + pending;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <div className="card">
      <div className="flex items-baseline justify-between">
        <h3 className="text-sm font-semibold tracking-wide text-muted">Progresso das tarefas</h3>
        <span className="text-xs text-muted">Situação atual, sem filtro de período</span>
      </div>
      {total === 0 ? (
        <p className="mt-2 text-sm text-muted">Nenhuma tarefa cadastrada.</p>
      ) : (
        <>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-gradient-to-r from-accent to-cyan transition-all duration-500" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-2 text-sm">
            <strong>{done}</strong> concluída(s) · <strong>{pending}</strong> pendente(s)
          </p>
        </>
      )}
    </div>
  );
}
