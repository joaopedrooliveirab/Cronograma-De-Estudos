import { formatDuration, formatPercent } from "@/lib/time";
import type { QuestionStats, StudyStats } from "@/lib/stats";

function Stat({ label, value, hint, tone = "" }: { label: string; value: string | number; hint?: string; tone?: string }) {
  return (
    <div className="card">
      <p className="text-xs font-medium tracking-wide text-muted">{label}</p>
      <p className={`stat-value mt-2 ${tone}`}>{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function StudyCards({ stats }: { stats: StudyStats }) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <Stat label="Pomodoros concluídos" value={stats.pomodoros} tone="text-text" />
      <Stat label="Tempo estudado" value={formatDuration(stats.minutes)} tone="text-text" hint="Sem o tempo de descanso" />
    </div>
  );
}

export function QuestionCards({ stats }: { stats: QuestionStats }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <Stat label="Respondidas" value={stats.answered} />
      <Stat label="Acertos" value={stats.correct} tone="text-success" />
      <Stat label="Erros" value={stats.wrong} tone="text-danger" />
      <Stat label="Aproveitamento" value={formatPercent(stats.rate)} tone="text-accent" />
    </div>
  );
}

export function TaskProgressCard({ done, pending }: { done: number; pending: number }) {
  const total = done + pending;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  return (
    <div className="card">
      <div className="flex items-baseline justify-between">
        <h3 className="section-title text-base">Progresso das tarefas</h3>
        <span className="text-xs text-muted">Situação atual, sem filtro de período</span>
      </div>
      {total === 0 ? (
        <p className="mt-2 text-sm text-muted">Nenhuma tarefa cadastrada.</p>
      ) : (
        <>
          <div className="progress mt-3">
            <div className="progress-bar bg-accent" style={{ width: `${pct}%` }} />
          </div>
          <p className="mt-2 text-sm">
            <strong>{done}</strong> concluída(s) · <strong>{pending}</strong> pendente(s)
          </p>
        </>
      )}
    </div>
  );
}
