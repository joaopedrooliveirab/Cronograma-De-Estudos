"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { canGoNext, PERIOD_OPTIONS, type Period, type PeriodKind } from "@/lib/periods";

interface PeriodNavProps {
  period: Period;
  now: Date;
  onKind: (kind: PeriodKind) => void;
  onShift: (delta: number) => void;
  onToday: () => void;
}

export function PeriodNav({ period, now, onKind, onShift, onToday }: PeriodNavProps) {
  const isCurrent = !canGoNext(period, now);
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <div className="flex rounded-control border border-border bg-surface p-1" role="tablist" aria-label="Período">
        {PERIOD_OPTIONS.map((option) => (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={period.kind === option.value}
            onClick={() => onKind(option.value)}
            className={`rounded-tag px-3 py-1.5 text-sm font-medium transition-colors duration-(--dur-button) ease-standard ${
              period.kind === option.value ? "bg-primary text-primary-fg" : "text-muted hover:bg-surface-2 hover:text-text"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-1">
        <button type="button" className="btn-icon" aria-label="Período anterior" onClick={() => onShift(-1)}>
          <ChevronLeft size={18} />
        </button>
        <span className="min-w-44 text-center text-sm font-semibold first-letter:uppercase" aria-live="polite">
          {period.label}
        </span>
        <button
          type="button"
          className="btn-icon"
          aria-label="Próximo período"
          disabled={isCurrent}
          onClick={() => onShift(1)}
        >
          <ChevronRight size={18} />
        </button>
      </div>
      <button type="button" className="btn" disabled={isCurrent} onClick={onToday}>
        Período atual
      </button>
    </div>
  );
}
