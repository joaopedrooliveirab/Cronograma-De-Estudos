import { findConflict } from "@/lib/schedule";
import {
  SCHEMA_VERSION,
  type AppData,
  type AppDataContent,
  type PreparationKind,
  type ScheduleEntry,
  type TaskStatus,
} from "@/types";

const APP_ID = "cronograma-organico";
const COLOR = /^#[0-9a-fA-F]{6}$/;
const DAY_KEY = /^\d{4}-\d{2}-\d{2}$/;
const PREP_KINDS: PreparationKind[] = ["concurso", "certificacao", "prova", "outro"];

export type Validation =
  | { ok: true; content: AppDataContent }
  | { ok: false; error: string };

type Obj = Record<string, unknown>;

class Invalid extends Error {}

function fail(message: string): never {
  throw new Invalid(message);
}

function isObj(value: unknown): value is Obj {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function list(value: unknown, path: string): Obj[] {
  if (!Array.isArray(value)) fail(`${path} deve ser uma lista.`);
  return value.map((item, i) => {
    if (!isObj(item)) fail(`${path}[${i}] deve ser um objeto.`);
    return item;
  });
}

function str(o: Obj, key: string, path: string): string {
  const v = o[key];
  if (typeof v !== "string" || v.trim() === "") fail(`${path}.${key} é obrigatório.`);
  return v;
}

function int(o: Obj, key: string, path: string, min: number, max = Infinity): number {
  const v = o[key];
  if (typeof v !== "number" || !Number.isInteger(v) || v < min || v > max) {
    fail(`${path}.${key} deve ser um inteiro entre ${min} e ${max === Infinity ? "∞" : max}.`);
  }
  return v;
}

function uniqueIds(items: Obj[], path: string): Set<string> {
  const ids = new Set<string>();
  items.forEach((item, i) => {
    const id = str(item, "id", `${path}[${i}]`);
    if (ids.has(id)) fail(`${path}[${i}].id duplicado.`);
    ids.add(id);
  });
  return ids;
}

function validateContent(source: Obj): AppDataContent {
  // Subjects
  const subjectsRaw = list(source.subjects, "subjects");
  const subjectIds = uniqueIds(subjectsRaw, "subjects");
  const subjectNames = new Set<string>();
  const subjects = subjectsRaw.map((o, i) => {
    const p = `subjects[${i}]`;
    const name = str(o, "name", p);
    const color = str(o, "color", p);
    if (!COLOR.test(color)) fail(`${p}.color deve estar no formato #RRGGBB.`);
    const key = name.trim().toLocaleLowerCase("pt-BR");
    if (subjectNames.has(key)) fail(`${p}.name repetido.`);
    subjectNames.add(key);
    return { id: o.id as string, name, color };
  });

  // Schedule
  const entriesRaw = list(source.scheduleEntries, "scheduleEntries");
  uniqueIds(entriesRaw, "scheduleEntries");
  const scheduleEntries: ScheduleEntry[] = entriesRaw.map((o, i) => {
    const p = `scheduleEntries[${i}]`;
    const kind = o.kind;
    if (kind !== "study" && kind !== "personal") fail(`${p}.kind inválido.`);
    const weekday = int(o, "weekday", p, 0, 6);
    const startMinutes = int(o, "startMinutes", p, 0, 1439);
    const endMinutes = int(o, "endMinutes", p, 1, 1439);
    if (endMinutes <= startMinutes) fail(`${p}: término deve ser posterior ao início.`);
    const entry: ScheduleEntry = {
      id: o.id as string,
      kind,
      weekday,
      startMinutes,
      endMinutes,
    };
    if (kind === "study") {
      const subjectId = str(o, "subjectId", p);
      if (!subjectIds.has(subjectId)) fail(`${p}.subjectId não existe em subjects.`);
      entry.subjectId = subjectId;
    } else {
      entry.title = str(o, "title", p);
    }
    return entry;
  });
  scheduleEntries.forEach((entry, i) => {
    const others = scheduleEntries.slice(0, i);
    if (findConflict(others, entry)) fail(`scheduleEntries[${i}] sobrepõe outra entrada no mesmo dia.`);
  });

  // Tasks
  const tasksRaw = list(source.tasks, "tasks");
  uniqueIds(tasksRaw, "tasks");
  const tasks = tasksRaw.map((o, i) => {
    const p = `tasks[${i}]`;
    const subjectId = str(o, "subjectId", p);
    if (!subjectIds.has(subjectId)) fail(`${p}.subjectId não existe em subjects.`);
    const status: TaskStatus = o.status === "done" ? "done" : "pending";
    if (o.status !== "pending" && o.status !== "done") fail(`${p}.status inválido.`);
    return {
      id: o.id as string,
      subjectId,
      description: str(o, "description", p),
      estimatedPomodoros: int(o, "estimatedPomodoros", p, 1),
      status,
      createdAt: str(o, "createdAt", p),
    };
  });

  // Settings
  if (!isObj(source.pomodoroSettings)) fail("pomodoroSettings deve ser um objeto.");
  const pomodoroSettings = {
    studyMinutes: int(source.pomodoroSettings, "studyMinutes", "pomodoroSettings", 1),
    breakMinutes: int(source.pomodoroSettings, "breakMinutes", "pomodoroSettings", 1),
  };

  // Study records
  const recordsRaw = list(source.studyRecords, "studyRecords");
  uniqueIds(recordsRaw, "studyRecords");
  const studyRecords = recordsRaw.map((o, i) => {
    const p = `studyRecords[${i}]`;
    const endedAt = str(o, "endedAt", p);
    if (Number.isNaN(Date.parse(endedAt))) fail(`${p}.endedAt não é uma data válida.`);
    const key = str(o, "dateKey", p);
    if (!DAY_KEY.test(key)) fail(`${p}.dateKey deve ser YYYY-MM-DD.`);
    const subjectColor = str(o, "subjectColor", p);
    if (!COLOR.test(subjectColor)) fail(`${p}.subjectColor inválido.`);
    const taskId = o.taskId;
    if (taskId !== null && typeof taskId !== "string") fail(`${p}.taskId inválido.`);
    return {
      id: o.id as string,
      endedAt,
      dateKey: key,
      durationMinutes: int(o, "durationMinutes", p, 1),
      subjectId: str(o, "subjectId", p),
      subjectName: str(o, "subjectName", p),
      subjectColor,
      taskId: taskId as string | null,
    };
  });

  // Preparations
  const prepsRaw = list(source.preparations, "preparations");
  const prepIds = uniqueIds(prepsRaw, "preparations");
  const preparations = prepsRaw.map((o, i) => {
    const p = `preparations[${i}]`;
    const kind = o.kind as PreparationKind;
    if (!PREP_KINDS.includes(kind)) fail(`${p}.kind inválido.`);
    return { id: o.id as string, name: str(o, "name", p), kind };
  });

  const prepSubjectsRaw = list(source.prepSubjects, "prepSubjects");
  uniqueIds(prepSubjectsRaw, "prepSubjects");
  const seenPrepSubjectNames = new Set<string>();
  const prepSubjects = prepSubjectsRaw.map((o, i) => {
    const p = `prepSubjects[${i}]`;
    const preparationId = str(o, "preparationId", p);
    if (!prepIds.has(preparationId)) fail(`${p}.preparationId não existe em preparations.`);
    const name = str(o, "name", p);
    const key = `${preparationId}|${name.trim().toLocaleLowerCase("pt-BR")}`;
    if (seenPrepSubjectNames.has(key)) fail(`${p}.name repetido na mesma preparação.`);
    seenPrepSubjectNames.add(key);
    return { id: o.id as string, preparationId, name };
  });

  const sessionsRaw = list(source.questionSessions, "questionSessions");
  uniqueIds(sessionsRaw, "questionSessions");
  const questionSessions = sessionsRaw.map((o, i) => {
    const p = `questionSessions[${i}]`;
    const date = str(o, "date", p);
    if (!DAY_KEY.test(date)) fail(`${p}.date deve ser YYYY-MM-DD.`);
    const answered = int(o, "answered", p, 1);
    const correct = int(o, "correct", p, 0, answered);
    return {
      id: o.id as string,
      date,
      prepSubjectId: str(o, "prepSubjectId", p),
      prepSubjectName: str(o, "prepSubjectName", p),
      preparationId: str(o, "preparationId", p),
      preparationName: str(o, "preparationName", p),
      answered,
      correct,
    };
  });

  return {
    subjects,
    scheduleEntries,
    tasks,
    pomodoroSettings,
    studyRecords,
    preparations,
    prepSubjects,
    questionSessions,
  };
}

/** Valida o conteúdo do usuário (campo `data` do backup, ou o estado salvo sem `schemaVersion`). */
export function validateAppContent(source: unknown): Validation {
  try {
    if (!isObj(source)) fail("O conteúdo deve ser um objeto.");
    return { ok: true, content: validateContent(source) };
  } catch (error) {
    if (error instanceof Invalid) return { ok: false, error: error.message };
    throw error;
  }
}

export function validateStoredData(source: unknown): { ok: true; data: AppData } | { ok: false; error: string } {
  if (!isObj(source)) return { ok: false, error: "Os dados salvos não são um objeto." };
  if (source.schemaVersion !== SCHEMA_VERSION) {
    return { ok: false, error: "Versão dos dados salvos não suportada." };
  }
  const result = validateAppContent(source);
  if (!result.ok) return result;
  return { ok: true, data: { schemaVersion: SCHEMA_VERSION, ...result.content } };
}

/** Lê e valida o texto de um arquivo de backup (regras 1 a 10 de contracts/backup-format.md). */
export function parseBackup(text: string): Validation {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ok: false, error: "O arquivo não é um JSON válido." };
  }
  if (!isObj(parsed) || parsed.app !== APP_ID) {
    return { ok: false, error: "O arquivo não é um backup do Cronograma Orgânico." };
  }
  if (parsed.schemaVersion !== SCHEMA_VERSION) {
    return {
      ok: false,
      error: `Versão do backup não suportada (esperada: ${SCHEMA_VERSION}).`,
    };
  }
  return validateAppContent(parsed.data);
}

export function buildBackup(data: AppData): string {
  const { schemaVersion, ...content } = data;
  return JSON.stringify(
    { app: APP_ID, schemaVersion, exportedAt: new Date().toISOString(), data: content },
    null,
    2,
  );
}

export function backupFileName(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `cronograma-organico-backup-${y}-${m}-${d}.json`;
}

export function summarize(content: AppDataContent): string[] {
  return [
    `${content.subjects.length} matéria(s)`,
    `${content.scheduleEntries.length} item(ns) no cronograma`,
    `${content.tasks.length} tarefa(s)`,
    `${content.studyRecords.length} Pomodoro(s) registrado(s)`,
    `${content.preparations.length} preparação(ões)`,
    `${content.questionSessions.length} sessão(ões) de questões`,
  ];
}
