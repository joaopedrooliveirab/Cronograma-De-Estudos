"use client";

import { Timer } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePomodoro } from "@/context/PomodoroContext";
import { formatClock } from "@/lib/time";

/** Mostra o temporizador em todas as páginas enquanto houver ciclo em andamento (FR-013). */
export function MiniTimer() {
  const { status, phase, remainingMs } = usePomodoro();
  const pathname = usePathname();
  if (status === "idle" || pathname.startsWith("/pomodoro")) return null;
  return (
    <Link
      href="/pomodoro"
      className="fixed bottom-16 right-4 z-40 flex items-center gap-2 rounded-full border border-accent/60 bg-surface-2 px-4 py-2 text-sm font-semibold shadow-lg shadow-accent/25 transition duration-200 hover:border-accent hover:-translate-y-0.5 md:bottom-4"
      aria-label="Abrir o Pomodoro"
    >
      <Timer size={16} className={phase === "study" ? "text-accent" : "text-cyan"} />
      <span className="tabular-nums">{formatClock(remainingMs)}</span>
      <span className="text-xs text-muted">
        {phase === "study" ? "Estudo" : "Descanso"}
        {status === "paused" ? " (pausado)" : ""}
      </span>
    </Link>
  );
}
