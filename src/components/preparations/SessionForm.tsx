"use client";

import { useState, type FormEvent } from "react";
import { Modal } from "@/components/ui/Modal";
import { useAppData } from "@/context/AppDataContext";
import { dateKey, formatPercent } from "@/lib/time";
import type { Preparation, QuestionSession } from "@/types";

interface SessionFormProps {
  preparation: Preparation;
  session?: QuestionSession;
  /** Matéria pré-selecionada ao registrar a partir do card da matéria */
  initialSubjectId?: string;
  onClose: () => void;
}

export function SessionForm({ preparation, session, initialSubjectId, onClose }: SessionFormProps) {
  const { data, actions } = useAppData();
  const subjects = data.prepSubjects.filter((s) => s.preparationId === preparation.id);
  const [date, setDate] = useState(session?.date ?? dateKey(new Date()));
  const [prepSubjectId, setPrepSubjectId] = useState(session?.prepSubjectId ?? initialSubjectId ?? subjects[0]?.id ?? "");
  const [answered, setAnswered] = useState(session ? String(session.answered) : "");
  const [correct, setCorrect] = useState(session ? String(session.correct) : "");
  const [error, setError] = useState<string | null>(null);

  const answeredN = Number(answered);
  const correctN = Number(correct);
  const valid =
    answered !== "" && correct !== "" && Number.isInteger(answeredN) && Number.isInteger(correctN) &&
    answeredN >= 1 && correctN >= 0 && correctN <= answeredN;

  function submit(event: FormEvent) {
    event.preventDefault();
    const prepSubject = subjects.find((s) => s.id === prepSubjectId);
    if (!prepSubject) return setError("Selecione uma matéria da preparação.");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return setError("Informe a data da sessão.");
    if (!Number.isInteger(answeredN) || answeredN < 1) return setError("Informe a quantidade de questões respondidas (mínimo 1).");
    if (!Number.isInteger(correctN) || correctN < 0) return setError("Informe a quantidade de acertos (0 ou mais).");
    if (correctN > answeredN) return setError("Os acertos não podem ser maiores que as questões respondidas.");
    const values = {
      date,
      prepSubjectId: prepSubject.id,
      prepSubjectName: prepSubject.name,
      preparationId: preparation.id,
      preparationName: preparation.name,
      answered: answeredN,
      correct: correctN,
    };
    if (session) actions.updateSession({ ...values, id: session.id });
    else actions.addSession(values);
    onClose();
  }

  return (
    <Modal title={session ? "Editar sessão de questões" : "Nova sessão de questões"} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label htmlFor="session-subject" className="label">Matéria</label>
          <select id="session-subject" className="input" value={prepSubjectId} onChange={(e) => setPrepSubjectId(e.target.value)}>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="session-date" className="label">Data</label>
          <input id="session-date" type="date" className="input" value={date} onChange={(e) => setDate(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="session-answered" className="label">Questões respondidas</label>
            <input id="session-answered" className="input" inputMode="numeric" value={answered} onChange={(e) => setAnswered(e.target.value)} />
          </div>
          <div>
            <label htmlFor="session-correct" className="label">Acertos</label>
            <input id="session-correct" className="input" inputMode="numeric" value={correct} onChange={(e) => setCorrect(e.target.value)} />
          </div>
        </div>
        <p className="rounded-control bg-surface-2 px-3 py-2 text-sm text-muted" aria-live="polite">
          Erros: <strong className="text-text">{valid ? answeredN - correctN : "—"}</strong> · Aproveitamento:{" "}
          <strong className="text-text">{valid ? formatPercent(correctN / answeredN) : "—"}</strong>
        </p>
        {error && <p className="field-error" role="alert">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" className="btn" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn btn-primary">Salvar</button>
        </div>
      </form>
    </Modal>
  );
}
