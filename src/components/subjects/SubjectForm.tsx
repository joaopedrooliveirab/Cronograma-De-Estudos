"use client";

import { useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { useAppData } from "@/context/AppDataContext";
import { nameTaken } from "@/lib/names";
import { SUBJECT_COLORS } from "@/lib/theme";
import type { Subject } from "@/types";

const DEFAULT_COLORS = SUBJECT_COLORS;

export function SubjectForm({ subject, onClose }: { subject?: Subject; onClose: () => void }) {
  const { data, actions } = useAppData();
  const [name, setName] = useState(subject?.name ?? "");
  const [color, setColor] = useState(
    subject?.color ?? DEFAULT_COLORS[data.subjects.length % DEFAULT_COLORS.length],
  );
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    if (name.trim() === "") return setError("Informe o nome da matéria.");
    if (nameTaken(data.subjects, name, subject?.id)) return setError("Já existe uma matéria com esse nome.");
    if (subject) actions.updateSubject({ ...subject, name, color });
    else actions.addSubject(name, color);
    onClose();
  }

  return (
    <Modal title={subject ? "Editar matéria" : "Nova matéria"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="subject-name" className="label">Nome</label>
          <input
            id="subject-name"
            className="input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
        </div>
        <div>
          <label htmlFor="subject-color" className="label">Cor de identificação</label>
          <div className="flex items-center gap-3">
            <input
              id="subject-color"
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="h-10 w-14 cursor-pointer rounded-control border border-border-strong bg-surface"
            />
            <div className="flex gap-1.5">
              {DEFAULT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Usar a cor ${c}`}
                  onClick={() => setColor(c)}
                  className="h-7 w-7 rounded-full border border-border-strong transition duration-(--dur-button) ease-standard hover:scale-110 hover:border-text active:scale-95"
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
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
