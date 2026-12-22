import type { ReactNode } from "react";

export function EmptyState({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-border-strong bg-surface/40 p-8 text-center text-sm text-muted">
      {children}
    </div>
  );
}
