"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAppData } from "@/context/AppDataContext";
import { resolvePrepSubjectName } from "@/lib/names";
import { questionTotals } from "@/lib/stats";
import { dateFromKey, formatPercent } from "@/lib/time";
import type { QuestionSession } from "@/types";

interface SessionHistoryProps {
  sessions: QuestionSession[];
  /** Sessões cuja matéria ainda existe podem ser editadas */
  onEdit?: (session: QuestionSession) => void;
}

export function SessionHistory({ sessions, onEdit }: SessionHistoryProps) {
  const { data, actions } = useAppData();
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [deleting, setDeleting] = useState<QuestionSession | null>(null);

  const subjectOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of sessions) map.set(s.prepSubjectId, resolvePrepSubjectName(data.prepSubjects, s));
    return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1], "pt-BR"));
  }, [sessions, data.prepSubjects]);

  const visible = useMemo(
    () =>
      sessions
        .filter((s) => subjectFilter === "all" || s.prepSubjectId === subjectFilter)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [sessions, subjectFilter],
  );
  const totals = questionTotals(visible);

  return (
    <section className="card space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="section-title">Histórico de questões</h2>
        <select
          className="input w-auto"
          aria-label="Filtrar por matéria"
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
        >
          <option value="all">Todas as matérias</option>
          {subjectOptions.map(([id, name]) => (
            <option key={id} value={id}>{name}</option>
          ))}
        </select>
      </div>
      {visible.length === 0 ? (
        <EmptyState>Nenhuma sessão registrada.</EmptyState>
      ) : (
        <>
          <p className="text-sm text-muted">
            Total: {totals.answered} respondidas · {totals.correct} acertos · {totals.wrong} erros ·
            aproveitamento <strong className="text-text">{formatPercent(totals.rate)}</strong>
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-sm">
              <thead>
                <tr className="text-left text-xs text-muted">
                  <th className="py-1 pr-2 font-medium">Data</th>
                  <th className="py-1 pr-2 font-medium">Matéria</th>
                  <th className="py-1 pr-2 text-right font-medium">Resp.</th>
                  <th className="py-1 pr-2 text-right font-medium">Acertos</th>
                  <th className="py-1 pr-2 text-right font-medium">Erros</th>
                  <th className="py-1 pr-2 text-right font-medium">Aprov.</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {visible.map((s) => {
                  const exists = data.prepSubjects.some((p) => p.id === s.prepSubjectId);
                  return (
                    <tr key={s.id} className="border-t border-border">
                      <td className="py-2 pr-2">{dateFromKey(s.date).toLocaleDateString("pt-BR")}</td>
                      <td className="py-2 pr-2">{resolvePrepSubjectName(data.prepSubjects, s)}</td>
                      <td className="py-2 pr-2 text-right tabular-nums">{s.answered}</td>
                      <td className="py-2 pr-2 text-right tabular-nums">{s.correct}</td>
                      <td className="py-2 pr-2 text-right tabular-nums">{s.answered - s.correct}</td>
                      <td className="py-2 pr-2 text-right tabular-nums">{formatPercent(s.correct / s.answered)}</td>
                      <td className="whitespace-nowrap py-2 text-right">
                        {onEdit && exists && (
                          <button type="button" className="btn-icon" aria-label="Editar sessão" onClick={() => onEdit(s)}>
                            <Pencil size={16} />
                          </button>
                        )}
                        <button type="button" className="btn-icon" aria-label="Excluir sessão" onClick={() => setDeleting(s)}>
                          <Trash2 size={16} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
      {deleting && (
        <ConfirmDialog
          title="Excluir sessão?"
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            actions.deleteSession(deleting.id);
            setDeleting(null);
          }}
        >
          <p>A sessão será removida do histórico e dos indicadores.</p>
        </ConfirmDialog>
      )}
    </section>
  );
}
