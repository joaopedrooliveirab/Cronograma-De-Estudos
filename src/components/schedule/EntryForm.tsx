"use client";

import { useState, type FormEvent } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Modal } from "@/components/ui/Modal";
import { useAppData } from "@/context/AppDataContext";
import { findConflict, validateTimes } from "@/lib/schedule";
import { formatTime, parseTime, WEEKDAYS } from "@/lib/time";
import type { EntryKind, ScheduleEntry } from "@/types";

interface EntryFormProps {
  entry?: ScheduleEntry;
  defaultWeekday?: number;
  onClose: () => void;
}

export function EntryForm({ entry, defaultWeekday = 0, onClose }: EntryFormProps) {
  const { data, actions } = useAppData();
  const [kind, setKind] = useState<EntryKind>(entry?.kind ?? "study");
  const [subjectId, setSubjectId] = useState(entry?.subjectId ?? data.subjects[0]?.id ?? "");
  const [title, setTitle] = useState(entry?.title ?? "");
  const [weekday, setWeekday] = useState(entry?.weekday ?? defaultWeekday);
  const [start, setStart] = useState(entry ? formatTime(entry.startMinutes) : "08:00");
  const [end, setEnd] = useState(entry ? formatTime(entry.endMinutes) : "09:00");
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const noSubjects = kind === "study" && data.subjects.length === 0;

  function submit(event: FormEvent) {
    event.preventDefault();
    if (kind === "study" && !data.subjects.some((s) => s.id === subjectId)) {
      return setError("Cadastre e selecione uma matéria primeiro.");
    }
    if (kind === "personal" && title.trim() === "") return setError("Informe o título do compromisso.");
    const startMinutes = parseTime(start);
    const endMinutes = parseTime(end);
    const timeError = validateTimes(startMinutes, endMinutes);
    if (timeError || startMinutes === null || endMinutes === null) return setError(timeError);

    const conflict = findConflict(data.scheduleEntries, {
      id: entry?.id,
      weekday,
      startMinutes,
      endMinutes,
    });
    if (conflict) {
      const subject = data.subjects.find((s) => s.id === conflict.subjectId);
      const label = conflict.kind === "study" ? (subject?.name ?? "Estudo") : (conflict.title ?? "Compromisso");
      return setError(
        `Conflito de horário com “${label}” (${formatTime(conflict.startMinutes)}–${formatTime(conflict.endMinutes)}) em ${WEEKDAYS[conflict.weekday]}.`,
      );
    }

    const base = { weekday, startMinutes, endMinutes, kind };
    const values: Omit<ScheduleEntry, "id"> =
      kind === "study" ? { ...base, subjectId } : { ...base, title: title.trim() };
    if (entry) actions.updateEntry({ ...values, id: entry.id });
    else actions.addEntry(values);
    onClose();
  }

  return (
    <>
      <Modal title={entry ? "Editar item do cronograma" : "Novo item do cronograma"} onClose={onClose}>
        <form onSubmit={submit} className="space-y-4">
          <div role="radiogroup" aria-label="Tipo" className="grid grid-cols-2 gap-2">
            {(["study", "personal"] as const).map((value) => (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={kind === value}
                onClick={() => setKind(value)}
                className={`btn ${kind === value ? "border-accent bg-surface-2 font-semibold" : ""}`}
              >
                {value === "study" ? "Atividade de estudo" : "Compromisso pessoal"}
              </button>
            ))}
          </div>
          {kind === "study" ? (
            <div>
              <label htmlFor="entry-subject" className="label">Matéria</label>
              <select
                id="entry-subject"
                className="input"
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
              >
                {data.subjects.map((s) => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              {noSubjects && (
                <p className="feedback-warning mt-2">Cadastre uma matéria na página Matérias primeiro.</p>
              )}
            </div>
          ) : (
            <div>
              <label htmlFor="entry-title" className="label">Título</label>
              <input id="entry-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
          )}
          <div>
            <label htmlFor="entry-weekday" className="label">Dia da semana</label>
            <select
              id="entry-weekday"
              className="input"
              value={weekday}
              onChange={(e) => setWeekday(Number(e.target.value))}
            >
              {WEEKDAYS.map((name, index) => (
                <option key={name} value={index}>{name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="entry-start" className="label">Início</label>
              <input id="entry-start" type="time" className="input" value={start} onChange={(e) => setStart(e.target.value)} />
            </div>
            <div>
              <label htmlFor="entry-end" className="label">Término</label>
              <input id="entry-end" type="time" className="input" value={end} onChange={(e) => setEnd(e.target.value)} />
            </div>
          </div>
          {error && <p className="field-error" role="alert">{error}</p>}
          <div className="flex items-center justify-between gap-2">
            {entry ? (
              <button type="button" className="btn btn-danger" onClick={() => setConfirmDelete(true)}>
                Excluir
              </button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <button type="button" className="btn" onClick={onClose}>Cancelar</button>
              <button type="submit" className="btn btn-primary" disabled={noSubjects}>Salvar</button>
            </div>
          </div>
        </form>
      </Modal>
      {confirmDelete && entry && (
        <ConfirmDialog
          title="Excluir este item?"
          onCancel={() => setConfirmDelete(false)}
          onConfirm={() => {
            actions.deleteEntry(entry.id);
            onClose();
          }}
        >
          <p>O item será removido do cronograma semanal.</p>
        </ConfirmDialog>
      )}
    </>
  );
}
