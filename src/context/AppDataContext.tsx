"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  emptyData,
  loadData,
  STORAGE_KEY,
  writeData,
  writeOverCorrupted,
} from "@/lib/storage";
import { dateKey, uid } from "@/lib/time";
import {
  SCHEMA_VERSION,
  type AppData,
  type AppDataContent,
  type PrepSubject,
  type Preparation,
  type PreparationKind,
  type QuestionSession,
  type ScheduleEntry,
  type StudyRecord,
  type Subject,
  type Task,
} from "@/types";

type Action =
  | { type: "replace"; data: AppData }
  | { type: "subject/add"; subject: Subject }
  | { type: "subject/update"; subject: Subject }
  | { type: "subject/delete"; id: string }
  | { type: "entry/add"; entry: ScheduleEntry }
  | { type: "entry/update"; entry: ScheduleEntry }
  | { type: "entry/delete"; id: string }
  | { type: "task/add"; task: Task }
  | { type: "task/update"; task: Task }
  | { type: "task/delete"; id: string }
  | { type: "settings"; studyMinutes: number; breakMinutes: number }
  | { type: "record/add"; record: StudyRecord }
  | { type: "prep/add"; preparation: Preparation }
  | { type: "prep/update"; preparation: Preparation }
  | { type: "prep/delete"; id: string }
  | { type: "prepSubject/add"; prepSubject: PrepSubject }
  | { type: "prepSubject/update"; prepSubject: PrepSubject }
  | { type: "prepSubject/delete"; id: string }
  | { type: "session/add"; session: QuestionSession }
  | { type: "session/update"; session: QuestionSession }
  | { type: "session/delete"; id: string };

function reducer(state: AppData, action: Action): AppData {
  switch (action.type) {
    case "replace":
      return action.data;
    case "subject/add":
      return { ...state, subjects: [...state.subjects, action.subject] };
    case "subject/update": {
      const { subject } = action;
      return {
        ...state,
        subjects: state.subjects.map((s) => (s.id === subject.id ? subject : s)),
        // renomear/recolorir atualiza o histórico (snapshots)
        studyRecords: state.studyRecords.map((r) =>
          r.subjectId === subject.id
            ? { ...r, subjectName: subject.name, subjectColor: subject.color }
            : r,
        ),
      };
    }
    case "subject/delete":
      // remove atividades e tarefas da matéria; os registros históricos permanecem
      return {
        ...state,
        subjects: state.subjects.filter((s) => s.id !== action.id),
        scheduleEntries: state.scheduleEntries.filter((e) => e.subjectId !== action.id),
        tasks: state.tasks.filter((t) => t.subjectId !== action.id),
      };
    case "entry/add":
      return { ...state, scheduleEntries: [...state.scheduleEntries, action.entry] };
    case "entry/update":
      return {
        ...state,
        scheduleEntries: state.scheduleEntries.map((e) => (e.id === action.entry.id ? action.entry : e)),
      };
    case "entry/delete":
      return { ...state, scheduleEntries: state.scheduleEntries.filter((e) => e.id !== action.id) };
    case "task/add":
      return { ...state, tasks: [...state.tasks, action.task] };
    case "task/update":
      return { ...state, tasks: state.tasks.map((t) => (t.id === action.task.id ? action.task : t)) };
    case "task/delete":
      return { ...state, tasks: state.tasks.filter((t) => t.id !== action.id) };
    case "settings":
      return {
        ...state,
        pomodoroSettings: { studyMinutes: action.studyMinutes, breakMinutes: action.breakMinutes },
      };
    case "record/add":
      return { ...state, studyRecords: [...state.studyRecords, action.record] };
    case "prep/add":
      return { ...state, preparations: [...state.preparations, action.preparation] };
    case "prep/update": {
      const { preparation } = action;
      return {
        ...state,
        preparations: state.preparations.map((p) => (p.id === preparation.id ? preparation : p)),
        questionSessions: state.questionSessions.map((s) =>
          s.preparationId === preparation.id ? { ...s, preparationName: preparation.name } : s,
        ),
      };
    }
    case "prep/delete":
      // sessões de questões permanecem como histórico
      return {
        ...state,
        preparations: state.preparations.filter((p) => p.id !== action.id),
        prepSubjects: state.prepSubjects.filter((s) => s.preparationId !== action.id),
      };
    case "prepSubject/add":
      return { ...state, prepSubjects: [...state.prepSubjects, action.prepSubject] };
    case "prepSubject/update": {
      const { prepSubject } = action;
      return {
        ...state,
        prepSubjects: state.prepSubjects.map((s) => (s.id === prepSubject.id ? prepSubject : s)),
        questionSessions: state.questionSessions.map((s) =>
          s.prepSubjectId === prepSubject.id ? { ...s, prepSubjectName: prepSubject.name } : s,
        ),
      };
    }
    case "prepSubject/delete":
      return { ...state, prepSubjects: state.prepSubjects.filter((s) => s.id !== action.id) };
    case "session/add":
      return { ...state, questionSessions: [...state.questionSessions, action.session] };
    case "session/update":
      return {
        ...state,
        questionSessions: state.questionSessions.map((s) => (s.id === action.session.id ? action.session : s)),
      };
    case "session/delete":
      return { ...state, questionSessions: state.questionSessions.filter((s) => s.id !== action.id) };
  }
}

export type ReplaceResult = { ok: true } | { ok: false; error: string };

interface Actions {
  addSubject(name: string, color: string): void;
  updateSubject(subject: Subject): void;
  deleteSubject(id: string): void;
  addEntry(entry: Omit<ScheduleEntry, "id">): void;
  updateEntry(entry: ScheduleEntry): void;
  deleteEntry(id: string): void;
  addTask(task: Pick<Task, "subjectId" | "description" | "estimatedPomodoros">): void;
  updateTask(task: Task): void;
  deleteTask(id: string): void;
  setSettings(studyMinutes: number, breakMinutes: number): void;
  addStudyRecord(input: {
    endedAt: Date;
    durationMinutes: number;
    subject: Subject;
    taskId: string | null;
  }): void;
  addPreparation(name: string, kind: PreparationKind): void;
  updatePreparation(preparation: Preparation): void;
  deletePreparation(id: string): void;
  addPrepSubject(preparationId: string, name: string): void;
  updatePrepSubject(prepSubject: PrepSubject): void;
  deletePrepSubject(id: string): void;
  addSession(session: Omit<QuestionSession, "id">): void;
  updateSession(session: QuestionSession): void;
  deleteSession(id: string): void;
  /** Grava primeiro e só então atualiza a memória; em falha, preserva os dados anteriores. */
  replaceAll(content: AppDataContent): ReplaceResult;
}

interface AppDataContextValue {
  data: AppData;
  hydrated: boolean;
  /** Dado salvo ilegível: nada é gravado até importar um backup (FR-031a). */
  blocked: boolean;
  blockedReason: string | null;
  /** Outra aba alterou os dados: edição bloqueada até recarregar (FR-031b). */
  stale: boolean;
  saveError: string | null;
  actions: Actions;
}

const AppDataContext = createContext<AppDataContextValue | null>(null);

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [data, dispatch] = useReducer(reducer, undefined, emptyData);
  const [hydrated, setHydrated] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [blockedReason, setBlockedReason] = useState<string | null>(null);
  const [stale, setStale] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const lastRaw = useRef<string | null>(null);
  const locked = useRef(false);

  const isLocked = blocked || stale;
  useEffect(() => {
    locked.current = isLocked;
  }, [isLocked]);

  // Carrega os dados salvos antes de qualquer gravação. O LocalStorage só existe no cliente, então
  // a leitura precisa acontecer após a montagem (o site é exportado estaticamente).
  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    const result = loadData();
    if (result.status === "blocked") {
      lastRaw.current = result.raw === "" ? null : result.raw;
      setBlockedReason(result.reason);
      setBlocked(true);
    } else {
      lastRaw.current = result.raw;
      dispatch({ type: "replace", data: result.data });
    }
    setHydrated(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  // Autosave: só depois de carregar, e nunca em estado bloqueado ou desatualizado.
  useEffect(() => {
    if (!hydrated || blocked || stale) return;
    const raw = JSON.stringify(data);
    if (raw === lastRaw.current) return;
    const result = writeData(raw, lastRaw.current);
    if (result.status === "saved") {
      lastRaw.current = result.raw;
      setSaveError(null);
    } else if (result.status === "stale") {
      setStale(true);
    } else {
      setSaveError(result.message);
    }
  }, [data, hydrated, blocked, stale]);

  // Alterações feitas por outra aba.
  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.storageArea !== window.localStorage) return;
      if (event.key !== null && event.key !== STORAGE_KEY) return;
      if (event.newValue !== lastRaw.current) setStale(true);
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const send = useCallback((action: Action) => {
    if (locked.current) return;
    dispatch(action);
  }, []);

  const replaceAll = useCallback(
    (content: AppDataContent): ReplaceResult => {
      if (stale) return { ok: false, error: "Os dados foram alterados em outra aba. Recarregue a página." };
      const next: AppData = { schemaVersion: SCHEMA_VERSION, ...content };
      const raw = JSON.stringify(next);
      const result = blocked ? writeOverCorrupted(raw, lastRaw.current) : writeData(raw, lastRaw.current);
      if (result.status === "stale") {
        setStale(true);
        return { ok: false, error: "Os dados foram alterados em outra aba. Recarregue a página." };
      }
      if (result.status === "error") return { ok: false, error: result.message };
      lastRaw.current = result.raw;
      setSaveError(null);
      setBlocked(false);
      setBlockedReason(null);
      dispatch({ type: "replace", data: next });
      return { ok: true };
    },
    [blocked, stale],
  );

  const actions = useMemo<Actions>(
    () => ({
      addSubject: (name, color) =>
        send({ type: "subject/add", subject: { id: uid(), name: name.trim(), color } }),
      updateSubject: (subject) => send({ type: "subject/update", subject: { ...subject, name: subject.name.trim() } }),
      deleteSubject: (id) => send({ type: "subject/delete", id }),
      addEntry: (entry) => send({ type: "entry/add", entry: { ...entry, id: uid() } }),
      updateEntry: (entry) => send({ type: "entry/update", entry }),
      deleteEntry: (id) => send({ type: "entry/delete", id }),
      addTask: (task) =>
        send({
          type: "task/add",
          task: {
            ...task,
            description: task.description.trim(),
            id: uid(),
            status: "pending",
            createdAt: new Date().toISOString(),
          },
        }),
      updateTask: (task) => send({ type: "task/update", task }),
      deleteTask: (id) => send({ type: "task/delete", id }),
      setSettings: (studyMinutes, breakMinutes) => send({ type: "settings", studyMinutes, breakMinutes }),
      addStudyRecord: ({ endedAt, durationMinutes, subject, taskId }) =>
        send({
          type: "record/add",
          record: {
            id: uid(),
            endedAt: endedAt.toISOString(),
            dateKey: dateKey(endedAt),
            durationMinutes,
            subjectId: subject.id,
            subjectName: subject.name,
            subjectColor: subject.color,
            taskId,
          },
        }),
      addPreparation: (name, kind) =>
        send({ type: "prep/add", preparation: { id: uid(), name: name.trim(), kind } }),
      updatePreparation: (preparation) =>
        send({ type: "prep/update", preparation: { ...preparation, name: preparation.name.trim() } }),
      deletePreparation: (id) => send({ type: "prep/delete", id }),
      addPrepSubject: (preparationId, name) =>
        send({ type: "prepSubject/add", prepSubject: { id: uid(), preparationId, name: name.trim() } }),
      updatePrepSubject: (prepSubject) =>
        send({ type: "prepSubject/update", prepSubject: { ...prepSubject, name: prepSubject.name.trim() } }),
      deletePrepSubject: (id) => send({ type: "prepSubject/delete", id }),
      addSession: (session) => send({ type: "session/add", session: { ...session, id: uid() } }),
      updateSession: (session) => send({ type: "session/update", session }),
      deleteSession: (id) => send({ type: "session/delete", id }),
      replaceAll,
    }),
    [send, replaceAll],
  );

  const value = useMemo(
    () => ({ data, hydrated, blocked, blockedReason, stale, saveError, actions }),
    [data, hydrated, blocked, blockedReason, stale, saveError, actions],
  );

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData(): AppDataContextValue {
  const context = useContext(AppDataContext);
  if (!context) throw new Error("useAppData deve ser usado dentro de AppDataProvider.");
  return context;
}
