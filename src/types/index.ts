export interface Subject {
  id: string;
  name: string;
  color: string;
}

export type EntryKind = "study" | "personal";

export interface ScheduleEntry {
  id: string;
  kind: EntryKind;
  subjectId?: string;
  title?: string;
  /** 0 = segunda ... 6 = domingo */
  weekday: number;
  startMinutes: number;
  endMinutes: number;
}

export type TaskStatus = "pending" | "done";

export interface Task {
  id: string;
  subjectId: string;
  description: string;
  estimatedPomodoros: number;
  status: TaskStatus;
  createdAt: string;
}

export interface PomodoroSettings {
  studyMinutes: number;
  breakMinutes: number;
}

export interface StudyRecord {
  id: string;
  endedAt: string;
  dateKey: string;
  durationMinutes: number;
  subjectId: string;
  subjectName: string;
  subjectColor: string;
  taskId: string | null;
}

export type PreparationKind = "concurso" | "certificacao" | "prova" | "outro";

export interface Preparation {
  id: string;
  name: string;
  kind: PreparationKind;
}

export interface PrepSubject {
  id: string;
  preparationId: string;
  name: string;
}

export interface QuestionSession {
  id: string;
  date: string;
  prepSubjectId: string;
  prepSubjectName: string;
  preparationId: string;
  preparationName: string;
  answered: number;
  correct: number;
}

/** Conteúdo do usuário (também é o campo `data` do backup). */
export interface AppDataContent {
  subjects: Subject[];
  scheduleEntries: ScheduleEntry[];
  tasks: Task[];
  pomodoroSettings: PomodoroSettings;
  studyRecords: StudyRecord[];
  preparations: Preparation[];
  prepSubjects: PrepSubject[];
  questionSessions: QuestionSession[];
}

export const SCHEMA_VERSION = 1;

/** Estado persistido no LocalStorage. */
export interface AppData extends AppDataContent {
  schemaVersion: typeof SCHEMA_VERSION;
}

export const PREPARATION_KINDS: { value: PreparationKind; label: string }[] = [
  { value: "concurso", label: "Concurso" },
  { value: "certificacao", label: "Certificação" },
  { value: "prova", label: "Prova" },
  { value: "outro", label: "Outro" },
];
