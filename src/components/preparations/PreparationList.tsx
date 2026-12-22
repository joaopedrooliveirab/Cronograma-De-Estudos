"use client";

import { Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { useAppData } from "@/context/AppDataContext";
import { PREPARATION_KINDS, type Preparation, type PreparationKind } from "@/types";

export function PreparationForm({
  preparation,
  onClose,
}: {
  preparation?: Preparation;
  onClose: () => void;
}) {
  const { actions } = useAppData();
  const [name, setName] = useState(preparation?.name ?? "");
  const [kind, setKind] = useState<PreparationKind>(preparation?.kind ?? "concurso");
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (name.trim() === "") return setError("Informe o nome da preparação.");
    if (preparation) actions.updatePreparation({ ...preparation, name, kind });
    else actions.addPreparation(name, kind);
    onClose();
  }

  return (
    <Modal title={preparation ? "Editar preparação" : "Nova preparação"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="prep-name" className="label">Nome</label>
          <input id="prep-name" className="input" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
        </div>
        <div>
          <label htmlFor="prep-kind" className="label">Tipo</label>
          <select id="prep-kind" className="input" value={kind} onChange={(e) => setKind(e.target.value as PreparationKind)}>
            {PREPARATION_KINDS.map((k) => (
              <option key={k.value} value={k.value}>{k.label}</option>
            ))}
          </select>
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

export interface ArchivedPreparation {
  id: string;
  name: string;
}

interface PreparationListProps {
  selectedId: string | null;
  archived: ArchivedPreparation[];
  onSelect: (id: string) => void;
}

export function PreparationList({ selectedId, archived, onSelect }: PreparationListProps) {
  const { data } = useAppData();
  const [creating, setCreating] = useState(false);

  const itemClass = (id: string) =>
    `w-full rounded-lg border px-3 py-2 text-left text-sm transition-colors ${
      selectedId === id ? "border-accent bg-surface-2 text-cyan" : "border-border hover:border-accent"
    }`;

  return (
    <div className="space-y-3">
      <button type="button" className="btn btn-primary w-full" onClick={() => setCreating(true)}>
        <Plus size={16} /> Nova preparação
      </button>
      <ul className="space-y-2">
        {data.preparations.map((p) => (
          <li key={p.id}>
            <button type="button" className={itemClass(p.id)} onClick={() => onSelect(p.id)}>
              <span className="block font-medium">{p.name}</span>
              <span className="text-xs text-muted">
                {PREPARATION_KINDS.find((k) => k.value === p.kind)?.label}
              </span>
            </button>
          </li>
        ))}
      </ul>
      {archived.length > 0 && (
        <div className="space-y-2">
          <h3 className="pt-2 text-xs font-semibold uppercase tracking-wide text-muted">
            Excluídas (histórico)
          </h3>
          <ul className="space-y-2">
            {archived.map((p) => (
              <li key={p.id}>
                <button type="button" className={itemClass(p.id)} onClick={() => onSelect(p.id)}>
                  {p.name}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      {creating && <PreparationForm onClose={() => setCreating(false)} />}
    </div>
  );
}
