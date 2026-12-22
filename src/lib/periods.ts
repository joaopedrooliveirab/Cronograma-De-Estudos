import { dateFromKey, dateKey } from "@/lib/time";

export type PeriodKind = "day" | "week" | "month" | "year";

export interface Period {
  kind: PeriodKind;
  start: Date;
  /** Exclusivo */
  end: Date;
  label: string;
}

export const PERIOD_OPTIONS: { value: PeriodKind; label: string }[] = [
  { value: "day", label: "Dia" },
  { value: "week", label: "Semana" },
  { value: "month", label: "Mês" },
  { value: "year", label: "Ano" },
];

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

const fmtDay = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long", year: "numeric" });
const fmtShort = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short" });
const fmtMonth = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" });

/** Período de calendário que contém a data de referência. Semana: segunda a domingo. */
export function periodFor(kind: PeriodKind, reference: Date): Period {
  const day = startOfDay(reference);
  if (kind === "day") {
    const end = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
    return { kind, start: day, end, label: fmtDay.format(day) };
  }
  if (kind === "week") {
    const offset = (day.getDay() + 6) % 7; // segunda = 0
    const start = new Date(day.getFullYear(), day.getMonth(), day.getDate() - offset);
    const end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7);
    const last = new Date(end.getFullYear(), end.getMonth(), end.getDate() - 1);
    return {
      kind,
      start,
      end,
      label: `${fmtShort.format(start)} – ${fmtShort.format(last)} de ${last.getFullYear()}`,
    };
  }
  if (kind === "month") {
    const start = new Date(day.getFullYear(), day.getMonth(), 1);
    const end = new Date(day.getFullYear(), day.getMonth() + 1, 1);
    return { kind, start, end, label: fmtMonth.format(start) };
  }
  const start = new Date(day.getFullYear(), 0, 1);
  const end = new Date(day.getFullYear() + 1, 0, 1);
  return { kind, start, end, label: String(start.getFullYear()) };
}

/** Data de referência do período anterior (delta -1) ou seguinte (delta +1). */
export function shiftReference(kind: PeriodKind, reference: Date, delta: number): Date {
  const d = startOfDay(reference);
  if (kind === "day") return new Date(d.getFullYear(), d.getMonth(), d.getDate() + delta);
  if (kind === "week") return new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7 * delta);
  if (kind === "month") return new Date(d.getFullYear(), d.getMonth() + delta, 1);
  return new Date(d.getFullYear() + delta, 0, 1);
}

/** Só é possível avançar quando o período exibido já terminou (FR-023a). */
export function canGoNext(period: Period, now: Date): boolean {
  return period.end.getTime() <= now.getTime();
}

export function isInPeriod(date: Date, period: Period): boolean {
  return date >= period.start && date < period.end;
}

/** Sessões de questões guardam só o dia (YYYY-MM-DD). */
export function isKeyInPeriod(key: string, period: Period): boolean {
  return isInPeriod(dateFromKey(key), period);
}

export interface Bucket {
  label: string;
  start: Date;
  end: Date;
}

/** Divisões do período para os gráficos: horas (dia), dias (semana/mês) ou meses (ano). */
export function buckets(period: Period, hourly: boolean): Bucket[] {
  const result: Bucket[] = [];
  const { start } = period;
  if (period.kind === "day") {
    if (!hourly) return [{ label: fmtShort.format(start), start, end: period.end }];
    for (let h = 0; h < 24; h++) {
      result.push({
        label: `${String(h).padStart(2, "0")}h`,
        start: new Date(start.getFullYear(), start.getMonth(), start.getDate(), h),
        end: new Date(start.getFullYear(), start.getMonth(), start.getDate(), h + 1),
      });
    }
    return result;
  }
  if (period.kind === "year") {
    for (let m = 0; m < 12; m++) {
      const s = new Date(start.getFullYear(), m, 1);
      result.push({
        label: new Intl.DateTimeFormat("pt-BR", { month: "short" }).format(s).replace(".", ""),
        start: s,
        end: new Date(start.getFullYear(), m + 1, 1),
      });
    }
    return result;
  }
  const weekdayShort = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];
  for (let d = new Date(start); d < period.end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    const next = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1);
    result.push({
      label: period.kind === "week" ? weekdayShort[(d.getDay() + 6) % 7] : String(d.getDate()),
      start: new Date(d),
      end: next,
    });
  }
  return result;
}

export { dateKey };
