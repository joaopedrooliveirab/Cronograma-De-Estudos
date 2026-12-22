import { buckets, isInPeriod, isKeyInPeriod, type Period } from "@/lib/periods";
import { resolvePrepSubjectName, resolvePreparationName, resolveSubject } from "@/lib/names";
import type {
  PrepSubject,
  Preparation,
  QuestionSession,
  StudyRecord,
  Subject,
  Task,
} from "@/types";

export interface SubjectShare {
  key: string;
  name: string;
  color: string;
  minutes: number;
}

export interface StudyStats {
  pomodoros: number;
  minutes: number;
  bySubject: SubjectShare[];
}

export function studyRecordsIn(records: StudyRecord[], period: Period): StudyRecord[] {
  return records.filter((r) => isInPeriod(new Date(r.endedAt), period));
}

export function studyStats(records: StudyRecord[], subjects: Subject[], period: Period): StudyStats {
  const inPeriod = studyRecordsIn(records, period);
  const shares = new Map<string, SubjectShare>();
  for (const record of inPeriod) {
    const resolved = resolveSubject(subjects, record);
    const share = shares.get(record.subjectId) ?? {
      key: record.subjectId,
      name: resolved.name,
      color: resolved.color,
      minutes: 0,
    };
    share.minutes += record.durationMinutes;
    shares.set(record.subjectId, share);
  }
  return {
    pomodoros: inPeriod.length,
    minutes: inPeriod.reduce((sum, r) => sum + r.durationMinutes, 0),
    bySubject: [...shares.values()].sort((a, b) => b.minutes - a.minutes),
  };
}

export interface StudyPoint {
  label: string;
  minutes: number;
  pomodoros: number;
}

export function studySeries(records: StudyRecord[], period: Period): StudyPoint[] {
  const inPeriod = studyRecordsIn(records, period);
  return buckets(period, true).map((bucket) => {
    const items = inPeriod.filter((r) => {
      const t = new Date(r.endedAt);
      return t >= bucket.start && t < bucket.end;
    });
    return {
      label: bucket.label,
      minutes: items.reduce((sum, r) => sum + r.durationMinutes, 0),
      pomodoros: items.length,
    };
  });
}

export interface QuestionFilter {
  preparationId: string | "all";
  prepSubjectId: string | "all";
}

export function filterSessions(
  sessions: QuestionSession[],
  period: Period,
  filter: QuestionFilter,
): QuestionSession[] {
  return sessions.filter(
    (s) =>
      isKeyInPeriod(s.date, period) &&
      (filter.preparationId === "all" || s.preparationId === filter.preparationId) &&
      (filter.prepSubjectId === "all" || s.prepSubjectId === filter.prepSubjectId),
  );
}

export interface QuestionStats {
  answered: number;
  correct: number;
  wrong: number;
  /** null = sem questões no recorte (FR-027b) */
  rate: number | null;
}

/** Aproveitamento consolidado = Σacertos ÷ Σrespondidas (FR-027a). */
export function questionTotals(sessions: QuestionSession[]): QuestionStats {
  const answered = sessions.reduce((sum, s) => sum + s.answered, 0);
  const correct = sessions.reduce((sum, s) => sum + s.correct, 0);
  return {
    answered,
    correct,
    wrong: answered - correct,
    rate: answered === 0 ? null : correct / answered,
  };
}

export interface QuestionPoint {
  label: string;
  correct: number;
  wrong: number;
  /** percentual (0-100) ou null quando não há questões no balde */
  rate: number | null;
}

export function questionSeries(sessions: QuestionSession[], period: Period): QuestionPoint[] {
  return buckets(period, false).map((bucket) => {
    const items = sessions.filter((s) => {
      const [y, m, d] = s.date.split("-").map(Number);
      const day = new Date(y, m - 1, d);
      return day >= bucket.start && day < bucket.end;
    });
    const totals = questionTotals(items);
    return {
      label: bucket.label,
      correct: totals.correct,
      wrong: totals.wrong,
      rate: totals.rate === null ? null : Math.round(totals.rate * 1000) / 10,
    };
  });
}

/** Progresso atual das tarefas, independente de período (FR-026). */
export function taskProgress(tasks: Task[]): { done: number; pending: number } {
  const done = tasks.filter((t) => t.status === "done").length;
  return { done, pending: tasks.length - done };
}

/** Pomodoros realizados por tarefa (derivado dos registros de estudo). */
export function pomodorosByTask(records: StudyRecord[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const record of records) {
    if (record.taskId) counts[record.taskId] = (counts[record.taskId] ?? 0) + 1;
  }
  return counts;
}

export interface FilterOption {
  id: string;
  name: string;
  deleted: boolean;
  preparationId?: string;
}

/** Opções de filtro: itens atuais mais os já excluídos que ainda têm sessões (FR-027). */
export function filterOptions(
  preparations: Preparation[],
  prepSubjects: PrepSubject[],
  sessions: QuestionSession[],
): { preparations: FilterOption[]; subjects: FilterOption[] } {
  const prepOptions = new Map<string, FilterOption>();
  const subjectOptions = new Map<string, FilterOption>();
  for (const p of preparations) prepOptions.set(p.id, { id: p.id, name: p.name, deleted: false });
  for (const s of prepSubjects) {
    subjectOptions.set(s.id, { id: s.id, name: s.name, deleted: false, preparationId: s.preparationId });
  }
  for (const session of sessions) {
    if (!prepOptions.has(session.preparationId)) {
      prepOptions.set(session.preparationId, {
        id: session.preparationId,
        name: resolvePreparationName(preparations, session),
        deleted: true,
      });
    }
    if (!subjectOptions.has(session.prepSubjectId)) {
      subjectOptions.set(session.prepSubjectId, {
        id: session.prepSubjectId,
        name: resolvePrepSubjectName(prepSubjects, session),
        deleted: true,
        preparationId: session.preparationId,
      });
    }
  }
  const byName = (a: FilterOption, b: FilterOption) => a.name.localeCompare(b.name, "pt-BR");
  return {
    preparations: [...prepOptions.values()].sort(byName),
    subjects: [...subjectOptions.values()].sort(byName),
  };
}
