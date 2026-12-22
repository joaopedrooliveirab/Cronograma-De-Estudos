"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Modal } from "@/components/ui/Modal";
import { useAppData } from "@/context/AppDataContext";
import { nameTaken } from "@/lib/names";
import type { PrepSubject } from "@/types";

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

export function PrepSubjectList({ preparationId }: { preparationId: string }) {
  const { data, actions } = useAppData();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<PrepSubject | null>(null);
  const [deleting, setDeleting] = useState<PrepSubject | null>(null);
  const subjects = data.prepSubjects.filter((s) => s.preparationId === preparationId);

  return (
    <section className="card space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="section-title">Matérias da preparação</h2>
        <button type="button" className="btn" onClick={() => setCreating(true)}>
          <Plus size={16} /> Adicionar
        </button>
      </div>
      {subjects.length === 0 ? (
        <p className="text-sm text-muted">Adicione as matérias desta preparação para registrar questões.</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {subjects.map((s) => (
            <li key={s.id} className="flex items-center gap-1 rounded-full border border-border bg-bg py-1 pl-3 pr-1 text-sm">
              {s.name}
              <button type="button" className="btn-icon h-7 w-7" aria-label={`Editar ${s.name}`} onClick={() => setEditing(s)}>
                <Pencil size={14} />
              </button>
              <button type="button" className="btn-icon h-7 w-7" aria-label={`Excluir ${s.name}`} onClick={() => setDeleting(s)}>
                <Trash2 size={14} />
              </button>
            </li>
          ))}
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
