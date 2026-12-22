import type { ScheduleEntry } from "@/types";

export interface TimeSlot {
  id?: string;
  weekday: number;
  startMinutes: number;
  endMinutes: number;
}

/** Retorna a mensagem de erro de horário, ou null se válido (FR-009). */
export function validateTimes(start: number | null, end: number | null): string | null {
  if (start === null || end === null) return "Informe os horários de início e término.";
  if (end <= start) return "O horário de término deve ser posterior ao de início.";
  return null;
}

/** Primeira entrada que se sobrepõe ao horário informado (FR-008). Encostar não é conflito. */
export function findConflict(
  entries: ScheduleEntry[],
  slot: TimeSlot,
): ScheduleEntry | null {
  return (
    entries.find(
      (entry) =>
        entry.id !== slot.id &&
        entry.weekday === slot.weekday &&
        entry.startMinutes < slot.endMinutes &&
        slot.startMinutes < entry.endMinutes,
    ) ?? null
  );
}
