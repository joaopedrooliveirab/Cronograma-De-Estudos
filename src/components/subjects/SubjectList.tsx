"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { SubjectForm } from "@/components/subjects/SubjectForm";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAppData } from "@/context/AppDataContext";
import type { Subject } from "@/types";

export function SubjectList() {
  const { data, actions } = useAppData();
  const [editing, setEditing] = useState<Subject | null>(null);
  const [deleting, setDeleting] = useState<Subject | null>(null);

  if (data.subjects.length === 0) {
    return <EmptyState>Nenhuma matéria cadastrada. Crie a primeira para montar seu cronograma.</EmptyState>;
  }

  const entryCount = deleting
    ? data.scheduleEntries.filter((e) => e.subjectId === deleting.id).length
    : 0;
  const taskCount = deleting ? data.tasks.filter((t) => t.subjectId === deleting.id).length : 0;

  return (
    <>
      <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {data.subjects.map((subject) => (
          <li key={subject.id} className="card flex items-center gap-3">
            <span
              className="h-4 w-4 shrink-0 rounded-full ring-4 ring-white/5"
              style={{ backgroundColor: subject.color }}
              aria-hidden
            />
            <span className="flex-1 truncate font-medium">{subject.name}</span>
            <button type="button" className="btn-icon" aria-label={`Editar ${subject.name}`} onClick={() => setEditing(subject)}>
              <Pencil size={16} />
            </button>
            <button type="button" className="btn-icon" aria-label={`Excluir ${subject.name}`} onClick={() => setDeleting(subject)}>
              <Trash2 size={16} />
            </button>
          </li>
        ))}
      </ul>
      {editing && <SubjectForm subject={editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDialog
          title={`Excluir “${deleting.name}”?`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            actions.deleteSubject(deleting.id);
            setDeleting(null);
          }}
        >
          <p>
            Serão removidas {entryCount} atividade(s) do cronograma e {taskCount} tarefa(s) dessa
            matéria.
          </p>
          <p>O histórico de estudo (Pomodoros e tempo já registrados) será mantido.</p>
        </ConfirmDialog>
      )}
    </>
  );
}
