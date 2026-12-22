"use client";

import { ListPlus, Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { useAppData } from "@/context/AppDataContext";
import { nameTaken } from "@/lib/names";
import { questionTotals } from "@/lib/stats";
import { formatPercent } from "@/lib/time";
import type { PrepSubject, QuestionSession } from "@/types";

function PrepSubjectForm({
  preparationId,
  prepSubject,
  onClose,
}: {
  preparationId: string;
  prepSubject?: PrepSubject;
  onClose: () => void;
}) {
  const { data, actions } = useAppData();
  const [name, setName] = useState(prepSubject?.name ?? "");
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (name.trim() === "") return setError("Informe o nome da matéria.");
    const siblings = data.prepSubjects.filter((s) => s.preparationId === preparationId);
    if (nameTaken(siblings, name, prepSubject?.id)) return setError("Já existe uma matéria com esse nome nesta preparação.");
    if (prepSubject) actions.updatePrepSubject({ ...prepSubject, name });
    else actions.addPrepSubject(preparationId, name);
    onClose();
  }

  return (
    <Modal title={prepSubject ? "Editar matéria" : "Nova matéria da preparação"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="prep-subject-name" className="label">Nome</label>
          <input id="prep-subject-name" className="input" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
        </div>
        {error && <p className="field-error" role="alert">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn btn-primary">Salvar</button>
        </div>
      </form>
    </Modal>
  );
}

/** Cor da barra conforme o aproveitamento: ≥ 70% verde, ≥ 50% âmbar, abaixo disso coral. */
function rateTone(rate: number): string {
  if (rate >= 0.7) return "bg-success";
  if (rate >= 0.5) return "bg-warning";
  return "bg-danger";
}

interface PrepSubjectListProps {
  preparationId: string;
  /** Sessões da preparação, usadas para o desempenho de cada matéria */
  sessions: QuestionSession[];
  onRegister: (prepSubjectId: string) => void;
}

export function PrepSubjectList({ preparationId, sessions, onRegister }: PrepSubjectListProps) {
  const { data, actions } = useAppData();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<PrepSubject | null>(null);
  const [deleting, setDeleting] = useState<PrepSubject | null>(null);
  const subjects = data.prepSubjects.filter((s) => s.preparationId === preparationId);

  return (
    <section className="space-y-4" aria-labelledby="prep-subjects-title">
      <div className="flex items-center justify-between gap-3">
        <h2 id="prep-subjects-title" className="section-title flex items-center gap-2 text-accent before:h-5 before:w-1 before:rounded-full before:bg-accent">
          Matérias da preparação
        </h2>
        <button type="button" className="btn" onClick={() => setCreating(true)}>
          <Plus size={16} /> Adicionar matéria
        </button>
      </div>

      {subjects.length === 0 ? (
        <EmptyState>Adicione as matérias desta preparação para registrar questões.</EmptyState>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {subjects.map((s) => {
            const totals = questionTotals(sessions.filter((x) => x.prepSubjectId === s.id));
            const pct = totals.rate === null ? 0 : Math.round(totals.rate * 100);
            return (
              <li key={s.id} className="card flex flex-col gap-4">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="min-w-0 truncate font-semibold" title={s.name}>{s.name}</h3>
                  <span className={`text-xl font-bold tabular-nums ${totals.rate === null ? "text-muted" : "text-cyan"}`}>
                    {formatPercent(totals.rate)}
                  </span>
                </div>
                <div>
                  <div
                    className="h-2.5 overflow-hidden rounded-full bg-surface-2"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={pct}
                    aria-label={`Aproveitamento em ${s.name}`}
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${totals.rate === null ? "" : rateTone(totals.rate)}`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="mt-2 text-xs text-muted">
                    {totals.answered === 0
                      ? "Nenhuma questão registrada"
                      : `${totals.correct} acertos · ${totals.wrong} erros · ${totals.answered} respondidas`}
                  </p>
                </div>
                <div className="mt-auto flex items-center justify-between gap-2">
                  <button type="button" className="btn btn-primary" onClick={() => onRegister(s.id)}>
                    <ListPlus size={16} /> Registrar questões
                  </button>
                  <div className="flex">
                    <button type="button" className="btn-icon" aria-label={`Editar ${s.name}`} onClick={() => setEditing(s)}>
                      <Pencil size={16} />
                    </button>
                    <button type="button" className="btn-icon" aria-label={`Excluir ${s.name}`} onClick={() => setDeleting(s)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {creating && <PrepSubjectForm preparationId={preparationId} onClose={() => setCreating(false)} />}
      {editing && <PrepSubjectForm preparationId={preparationId} prepSubject={editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDialog
          title={`Excluir “${deleting.name}”?`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            actions.deletePrepSubject(deleting.id);
            setDeleting(null);
          }}
        >
          <p>A matéria sai da lista de seleção. As sessões de questões já registradas continuam no histórico e nos indicadores.</p>
        </ConfirmDialog>
      )}
    </section>
  );
}
