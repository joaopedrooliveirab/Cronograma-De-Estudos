import type {
  PrepSubject,
  Preparation,
  QuestionSession,
  StudyRecord,
  Subject,
} from "@/types";

export function normalizeName(name: string): string {
  return name.trim().toLocaleLowerCase("pt-BR");
}

/** Há outro item com o mesmo nome (sem diferenciar maiúsculas)? */
export function nameTaken(
  items: { id: string; name: string }[],
  name: string,
  exceptId?: string,
): boolean {
  const target = normalizeName(name);
  return items.some((item) => item.id !== exceptId && normalizeName(item.name) === target);
}

/** Nome e cor da matéria de um registro: valor atual se existir, senão o snapshot. */
export function resolveSubject(
  subjects: Subject[],
  record: Pick<StudyRecord, "subjectId" | "subjectName" | "subjectColor">,
): { name: string; color: string; exists: boolean } {
  const live = subjects.find((s) => s.id === record.subjectId);
  if (live) return { name: live.name, color: live.color, exists: true };
  return { name: record.subjectName, color: record.subjectColor, exists: false };
}

export function resolvePreparationName(
  preparations: Preparation[],
  session: Pick<QuestionSession, "preparationId" | "preparationName">,
): string {
  return (
    preparations.find((p) => p.id === session.preparationId)?.name ?? session.preparationName
  );
}

export function resolvePrepSubjectName(
  prepSubjects: PrepSubject[],
  session: Pick<QuestionSession, "prepSubjectId" | "prepSubjectName">,
): string {
  return (
    prepSubjects.find((s) => s.id === session.prepSubjectId)?.name ?? session.prepSubjectName
  );
}
