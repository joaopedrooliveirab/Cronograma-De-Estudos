"use client";

import { useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { useAppData } from "@/context/AppDataContext";
import type { Task } from "@/types";

export function TaskForm({ task, onClose }: { task?: Task; onClose: () => void }) {
  const { data, actions } = useAppData();
  const [subjectId, setSubjectId] = useState(task?.subjectId ?? data.subjects[0]?.id ?? "");
  const [description, setDescription] = useState(task?.description ?? "");
  const [estimated, setEstimated] = useState(String(task?.estimatedPomodoros ?? 1));
  const [error, setError] = useState<string | null>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    const count = Number(estimated);
    if (!data.subjects.some((s) => s.id === subjectId)) return setError("Selecione uma matéria cadastrada.");
    if (description.trim() === "") return setError("Descreva a tarefa.");
    if (!Number.isInteger(count) || count < 1) return setError("A estimativa deve ser um inteiro a partir de 1.");
    if (task) actions.updateTask({ ...task, subjectId, description: description.trim(), estimatedPomodoros: count });
    else actions.addTask({ subjectId, description, estimatedPomodoros: count });
    onClose();
  }

  return (
    <Modal title={task ? "Editar tarefa" : "Nova tarefa"} onClose={onClose}>
      {data.subjects.length === 0 ? (
        <p className="text-sm text-warning">Cadastre uma matéria na página Matérias antes de criar tarefas.</p>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="task-subject" className="label">Matéria</label>
            <select id="task-subject" className="input" value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
              {data.subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="task-description" className="label">Descrição</label>
            <input id="task-description" className="input" value={description} onChange={(e) => setDescription(e.target.value)} autoFocus />
          </div>
          <div>
            <label htmlFor="task-estimated" className="label">Pomodoros estimados</label>
            <input id="task-estimated" className="input" inputMode="numeric" value={estimated} onChange={(e) => setEstimated(e.target.value)} />
          </div>
          {error && <p className="field-error" role="alert">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" className="btn" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn btn-primary">Salvar</button>
          </div>
        </form>
      )}
    </Modal>
  );
}
