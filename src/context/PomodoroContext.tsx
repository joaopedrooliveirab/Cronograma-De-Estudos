"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAppData } from "@/context/AppDataContext";
import { audioEngine, type AmbientMode } from "@/lib/audio/engine";
import {
  updateAudioPreferences,
  useAudioPreferences,
  type AudioPreferences,
} from "@/lib/audio/preferences";
import type { Subject, Task } from "@/types";

export type Phase = "study" | "break";
export type TimerStatus = "idle" | "running" | "paused";

interface Target {
  subjectId: string | null;
  taskId: string | null;
}

/** Controles de áudio expostos ao painel de sons. */
export interface PomodoroAudio {
  preferences: AudioPreferences;
  update(patch: Partial<AudioPreferences>): void;
  /** Toca o sino uma vez, para o usuário testar volume e som */
  testBell(): void;
  /** Pré-escuta do som ambiente fora de um ciclo de estudo */
  previewing: boolean;
  togglePreview(): void;
  /** O navegador bloqueou (ou não conseguiu reproduzir) o som ambiente */
  ambientBlocked: boolean;
}

interface PomodoroContextValue {
  phase: Phase;
  status: TimerStatus;
  /** Tempo restante exibido, em ms */
  remainingMs: number;
  /** Duração total do ciclo atual (ou a configurada, se parado), para indicadores visuais */
  totalMs: number;
  /** Matéria e tarefa efetivas (somente as que ainda existem) */
  subject: Subject | null;
  task: Task | null;
  finished: boolean;
  error: string | null;
  selectSubject(subjectId: string | null): void;
  selectTask(task: Task | null): void;
  start(): void;
  pause(): void;
  resume(): void;
  restart(): void;
  audio: PomodoroAudio;
}

const PomodoroContext = createContext<PomodoroContextValue | null>(null);

interface Cycle {
  subjectId: string;
  taskId: string | null;
  minutes: number;
}

export function PomodoroProvider({ children }: { children: ReactNode }) {
  const { data, actions } = useAppData();
  const { studyMinutes, breakMinutes } = data.pomodoroSettings;

  const [phase, setPhase] = useState<Phase>("study");
  const [status, setStatus] = useState<TimerStatus>("idle");
  const [remainingMs, setRemainingMs] = useState(0);
  const [cycleMs, setCycleMs] = useState(0);
  const audioPrefs = useAudioPreferences();
  const [previewing, setPreviewing] = useState(false);
  const [ambientBlocked, setAmbientBlocked] = useState(false);
  const audioPrefsRef = useRef(audioPrefs);
  const cycleToken = useRef(0); // identifica o ciclo em andamento
  const ringedToken = useRef(0); // último ciclo cujo sino já tocou
  // Seleção feita pelo usuário; enquanto não houver, vale a última usada (FR-012a).
  const [chosen, setChosen] = useState<Target | null>(null);
  const [finished, setFinished] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const endsAt = useRef(0);
  const cycle = useRef<Cycle | null>(null);

  const records = data.studyRecords;
  const lastUsed = useMemo<Target>(() => {
    const last = records.reduce<(typeof records)[number] | null>(
      (latest, r) => (latest === null || r.endedAt > latest.endedAt ? r : latest),
      null,
    );
    return last ? { subjectId: last.subjectId, taskId: last.taskId } : { subjectId: null, taskId: null };
  }, [records]);
  const target = chosen ?? lastUsed;

  const task = useMemo(
    () => data.tasks.find((t) => t.id === target.taskId) ?? null,
    [data.tasks, target.taskId],
  );
  const subject = useMemo(() => {
    const id = task ? task.subjectId : target.subjectId;
    return data.subjects.find((s) => s.id === id) ?? null;
  }, [data.subjects, task, target.subjectId]);

  const completeCycle = useCallback(() => {
    // Um único sino por finalização, mesmo que o fim seja detectado mais de uma vez.
    if (ringedToken.current !== cycleToken.current) {
      ringedToken.current = cycleToken.current;
      if (audioPrefsRef.current.bellEnabled) audioEngine.playBell(audioPrefsRef.current.bellVolume);
    }
    setPreviewing(false);
    if (phase === "study") {
      const current = cycle.current;
      const owner = current ? data.subjects.find((s) => s.id === current.subjectId) : null;
      if (current && owner) {
        actions.addStudyRecord({
          endedAt: new Date(endsAt.current),
          durationMinutes: current.minutes,
          subject: owner,
          taskId: current.taskId,
        });
      }
      setPhase("break");
    } else {
      setPhase("study");
    }
    cycle.current = null;
    setStatus("idle");
    setFinished(true);
  }, [phase, data.subjects, actions]);

  // Contagem por instante-alvo: não deriva com a aba em segundo plano (SC-004).
  useEffect(() => {
    if (status !== "running") return;
    const tick = () => {
      const left = endsAt.current - Date.now();
      if (left <= 0) {
        setRemainingMs(0);
        completeCycle();
      } else {
        setRemainingMs(left);
      }
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [status, completeCycle]);

  const idleMs = (phase === "study" ? studyMinutes : breakMinutes) * 60_000;
  const shownMs = status === "idle" ? idleMs : remainingMs;
  const totalMs = status === "idle" ? idleMs : cycleMs;

  // Preferências sempre atuais para o sino, sem recriar o temporizador a cada ajuste.
  useEffect(() => {
    audioPrefsRef.current = audioPrefs;
  }, [audioPrefs]);

  // Som ambiente: toca no estudo em andamento, pausa com o Pomodoro, para ao terminar/reiniciar.
  useEffect(() => {
    const studying = status === "running" && phase === "study";
    const mode: AmbientMode =
      studying || (status === "idle" && previewing) ? "play" : status === "paused" ? "pause" : "stop";
    audioEngine.syncAmbient(audioPrefs.ambient, audioPrefs.ambientVolume, mode, {
      onPlaying: () => setAmbientBlocked(false),
      onBlocked: () => setAmbientBlocked(true),
    });
  }, [status, phase, previewing, audioPrefs.ambient, audioPrefs.ambientVolume]);

  const updateAudio = useCallback((patch: Partial<AudioPreferences>) => {
    if (patch.ambient === "none") setPreviewing(false);
    if (patch.ambient !== undefined) setAmbientBlocked(false);
    updateAudioPreferences(patch);
  }, []);

  const testBell = useCallback(() => {
    audioEngine.unlock();
    audioEngine.playBell(audioPrefsRef.current.bellVolume);
  }, []);

  const togglePreview = useCallback(() => {
    audioEngine.unlock();
    setPreviewing((on) => !on);
  }, []);

  const audio = useMemo<PomodoroAudio>(
    () => ({ preferences: audioPrefs, update: updateAudio, testBell, previewing, togglePreview, ambientBlocked }),
    [audioPrefs, updateAudio, testBell, previewing, togglePreview, ambientBlocked],
  );

  // Título da aba avisa andamento e fim do ciclo.
  useEffect(() => {
    const base = "Cronograma Orgânico";
    if (status !== "idle") {
      const total = Math.max(0, Math.ceil(shownMs / 1000));
      const mm = String(Math.floor(total / 60)).padStart(2, "0");
      const ss = String(total % 60).padStart(2, "0");
      document.title = `${mm}:${ss} ${phase === "study" ? "Estudo" : "Descanso"} · ${base}`;
    } else if (finished) {
      document.title = `Ciclo concluído! · ${base}`;
    } else {
      document.title = base;
    }
  }, [status, shownMs, phase, finished]);

  const begin = useCallback(
    (ms: number) => {
      cycleToken.current += 1;
      endsAt.current = Date.now() + ms;
      setRemainingMs(ms);
      setCycleMs(ms);
      setStatus("running");
      setFinished(false);
    },
    [],
  );

  const start = useCallback(() => {
    audioEngine.unlock(); // dentro do clique: libera o áudio para o sino do fim do ciclo
    setError(null);
    if (phase === "study") {
      if (!subject) {
        setError("Selecione uma matéria ou tarefa antes de iniciar o estudo.");
        return;
      }
      cycle.current = { subjectId: subject.id, taskId: task?.id ?? null, minutes: studyMinutes };
      begin(studyMinutes * 60_000);
    } else {
      setPreviewing(false); // o som ambiente só acompanha o estudo
      begin(breakMinutes * 60_000);
    }
  }, [phase, subject, task, studyMinutes, breakMinutes, begin]);

  const pause = useCallback(() => {
    if (status !== "running") return;
    setRemainingMs(Math.max(0, endsAt.current - Date.now()));
    setStatus("paused");
  }, [status]);

  const resume = useCallback(() => {
    if (status !== "paused") return;
    audioEngine.unlock();
    endsAt.current = Date.now() + remainingMs;
    setStatus("running");
  }, [status, remainingMs]);

  const restart = useCallback(() => {
    // Ciclo interrompido não gera Pomodoro nem tempo estudado (FR-016b).
    cycle.current = null;
    setPreviewing(false);
    setStatus("idle");
    setFinished(false);
    setError(null);
  }, []);

  const selectSubject = useCallback((subjectId: string | null) => {
    setChosen({ subjectId, taskId: null });
    setError(null);
  }, []);

  const selectTask = useCallback((next: Task | null) => {
    setChosen((current) => ({
      subjectId: next ? next.subjectId : (current ?? lastUsed).subjectId,
      taskId: next ? next.id : null,
    }));
    setError(null);
  }, [lastUsed]);

  const value = useMemo<PomodoroContextValue>(
    () => ({
      phase,
      status,
      remainingMs: shownMs,
      totalMs,
      subject,
      task,
      finished,
      error,
      selectSubject,
      selectTask,
      start,
      pause,
      resume,
      restart,
      audio,
    }),
    [phase, status, shownMs, totalMs, subject, task, finished, error, selectSubject, selectTask, start, pause, resume, restart, audio],
  );

  return <PomodoroContext.Provider value={value}>{children}</PomodoroContext.Provider>;
}

export function usePomodoro(): PomodoroContextValue {
  const context = useContext(PomodoroContext);
  if (!context) throw new Error("usePomodoro deve ser usado dentro de PomodoroProvider.");
  return context;
}
