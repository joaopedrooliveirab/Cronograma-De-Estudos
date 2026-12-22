"use client";

import type { ScheduleEntry, Subject } from "@/types";
import { FALLBACK_SUBJECT_COLOR, readableTextOn } from "@/lib/theme";
import { formatTime, WEEKDAYS } from "@/lib/time";

const HOUR_HEIGHT = 52;

interface WeekGridProps {
  entries: ScheduleEntry[];
  subjects: Subject[];
  onSelect: (entry: ScheduleEntry) => void;
}

export function WeekGrid({ entries, subjects, onSelect }: WeekGridProps) {
  const firstHour = Math.min(6, ...entries.map((e) => Math.floor(e.startMinutes / 60)));
  const lastHour = Math.max(22, ...entries.map((e) => Math.ceil(e.endMinutes / 60)));
  const hours = Array.from({ length: lastHour - firstHour }, (_, i) => firstHour + i);
  const height = hours.length * HOUR_HEIGHT;

  return (
    <div className="card overflow-x-auto p-0">
      <div className="grid min-w-[760px]" style={{ gridTemplateColumns: "56px repeat(7, minmax(0, 1fr))" }}>
        <div className="border-b border-border" />
        {WEEKDAYS.map((name) => (
          <div key={name} className="border-b border-l border-border bg-surface-2 px-2 py-2.5 text-center text-sm font-semibold">
            {name}
          </div>
        ))}

        <div className="relative" style={{ height }}>
          {hours.map((hour, index) => (
            <div
              key={hour}
              className="absolute right-2 -translate-y-2 text-[11px] text-muted"
              style={{ top: index * HOUR_HEIGHT }}
            >
              {index === 0 ? "" : formatTime(hour * 60)}
            </div>
          ))}
        </div>
        {WEEKDAYS.map((name, weekday) => (
          <div key={name} className="relative border-l border-border" style={{ height }}>
            {hours.map((hour, index) => (
              <div
                key={hour}
                className="absolute inset-x-0 border-t border-border/50"
                style={{ top: index * HOUR_HEIGHT }}
              />
            ))}
            {entries
              .filter((entry) => entry.weekday === weekday)
              .map((entry) => {
                const subject = subjects.find((s) => s.id === entry.subjectId);
                const study = entry.kind === "study";
                const top = ((entry.startMinutes - firstHour * 60) / 60) * HOUR_HEIGHT;
                const blockHeight = ((entry.endMinutes - entry.startMinutes) / 60) * HOUR_HEIGHT;
                const label = study ? (subject?.name ?? "Estudo") : (entry.title ?? "Compromisso");
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => onSelect(entry)}
                    title={`${label} · ${formatTime(entry.startMinutes)}–${formatTime(entry.endMinutes)}${study ? "" : " (pessoal)"}`}
                    className={`absolute inset-x-1 overflow-hidden rounded-tag px-1.5 py-1 text-left text-xs leading-tight shadow-card transition duration-(--dur-card) ease-standard hover:z-10 hover:-translate-y-px hover:shadow-pop ${
                      study ? "" : "border border-dashed border-taupe bg-surface-2 text-muted"
                    }`}
                    style={{
                      top,
                      height: Math.max(blockHeight - 2, 18),
                      ...(study
                        ? {
                            backgroundColor: subject?.color ?? FALLBACK_SUBJECT_COLOR,
                            color: readableTextOn(subject?.color ?? FALLBACK_SUBJECT_COLOR),
                          }
                        : {}),
                    }}
                  >
                    <span className="block truncate font-semibold">{label}</span>
                    <span className="block truncate opacity-80">
                      {formatTime(entry.startMinutes)}–{formatTime(entry.endMinutes)}
                    </span>
                  </button>
                );
              })}
          </div>
        ))}
      </div>
    </div>
  );
}
