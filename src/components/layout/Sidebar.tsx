"use client";

import { Database, Leaf } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/components/layout/navItems";

export function Sidebar({ onOpenData }: { onOpenData: () => void }) {
  const pathname = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-border bg-surface/90 p-4 backdrop-blur md:flex">
      <div className="mb-8 flex items-center gap-2 px-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-cyan text-bg shadow-md shadow-accent/30">
          <Leaf size={20} />
        </span>
        <span className="text-base font-bold leading-tight tracking-tight">Cronograma Orgânico</span>
      </div>
      <nav className="flex flex-1 flex-col gap-1" aria-label="Principal">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname === `${href}/`;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition duration-200 ${
                active
                  ? "bg-accent/15 text-text before:absolute before:inset-y-2 before:left-0 before:w-1 before:rounded-full before:bg-gradient-to-b before:from-accent before:to-cyan"
                  : "text-muted hover:translate-x-0.5 hover:bg-surface-2 hover:text-text"
              }`}
            >
              <Icon size={18} className={active ? "text-cyan" : ""} />
              {label}
            </Link>
          );
        })}
      </nav>
      <button
        type="button"
        onClick={onOpenData}
        className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted transition duration-200 hover:bg-surface-2 hover:text-text"
      >
        <Database size={18} />
        Dados e backup
      </button>
    </aside>
  );
}
