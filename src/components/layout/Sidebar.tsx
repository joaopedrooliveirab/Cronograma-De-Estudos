"use client";

import { Database, Leaf } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/components/layout/navItems";

export function Sidebar({ onOpenData }: { onOpenData: () => void }) {
  const pathname = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col border-r border-border bg-surface p-4 md:flex">
      <div className="mb-8 flex items-center gap-2 px-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-accent to-cyan text-white">
          <Leaf size={20} />
        </span>
        <span className="text-lg font-bold leading-tight">Cronograma Orgânico</span>
      </div>
      <nav className="flex flex-1 flex-col gap-1" aria-label="Principal">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname === `${href}/`;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? "bg-surface-2 text-cyan"
                  : "text-muted hover:bg-surface-2 hover:text-text"
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>
      <button
        type="button"
        onClick={onOpenData}
        className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted transition-colors hover:bg-surface-2 hover:text-text"
      >
        <Database size={18} />
        Dados e backup
      </button>
    </aside>
  );
}
