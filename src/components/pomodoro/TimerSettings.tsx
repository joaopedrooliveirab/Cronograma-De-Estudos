"use client";

import { useState, type FormEvent } from "react";
import { useAppData } from "@/context/AppDataContext";

export function TimerSettings() {
  const { data, actions } = useAppData();
  const [study, setStudy] = useState(String(data.pomodoroSettings.studyMinutes));
  const [rest, setRest] = useState(String(data.pomodoroSettings.breakMinutes));
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function submit(event: FormEvent) {
    event.preventDefault();
    const studyMinutes = Number(study);
    const breakMinutes = Number(rest);
    const valid = (n: number) => Number.isInteger(n) && n >= 1 && n <= 600;
    if (!valid(studyMinutes) || !valid(breakMinutes)) {
      return setMessage({ ok: false, text: "Informe durações inteiras, de 1 a 600 minutos." });
    }
    actions.setSettings(studyMinutes, breakMinutes);
    setMessage({ ok: true, text: "Durações salvas. Valem a partir do próximo ciclo." });
  }

  return (
    <form onSubmit={submit} className="card space-y-3">
      <h2 className="section-title">Durações</h2>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="study-min" className="label">Estudo (min)</label>
          <input id="study-min" className="input" inputMode="numeric" value={study} onChange={(e) => setStudy(e.target.value)} />
        </div>
        <div>
          <label htmlFor="break-min" className="label">Descanso (min)</label>
          <input id="break-min" className="input" inputMode="numeric" value={rest} onChange={(e) => setRest(e.target.value)} />
        </div>
      </div>
      {message && (
        <p className={message.ok ? "feedback-success mt-2" : "field-error"} role={message.ok ? "status" : "alert"}>
          {message.text}
        </p>
      )}
      <button type="submit" className="btn">Salvar durações</button>
    </form>
  );
}
