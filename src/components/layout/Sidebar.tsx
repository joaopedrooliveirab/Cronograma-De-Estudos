"use client";

import { Database, Leaf } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/components/layout/navItems";

export function Sidebar({ onOpenData }: { onOpenData: () => void }) {
  const pathname = usePathname();
  return (
    <aside data-surface="dark" className="fixed inset-y-0 left-0 hidden w-(--sidebar-width) flex-col bg-sidebar p-4 text-sidebar-text md:flex">
      <div className="mb-8 flex items-center gap-2 px-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-control bg-sand text-primary">
          <Leaf size={20} />
        </span>
        <span className="font-display text-lg font-semibold leading-tight">Cronograma Orgânico</span>
      </div>
      <nav className="flex flex-1 flex-col gap-1" aria-label="Principal">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname === `${href}/`;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-control px-3 py-2.5 text-sm font-medium transition-colors duration-(--dur-button) ease-standard ${
                active
                  ? "bg-sidebar-active text-sidebar-text"
                  : "text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-text"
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
        className="flex items-center gap-3 rounded-control px-3 py-2.5 text-sm font-medium text-sidebar-muted transition-colors duration-(--dur-button) ease-standard hover:bg-sidebar-hover hover:text-sidebar-text active:bg-sidebar-active"
      >
        <Database size={18} />
        Dados e backup
      </button>
    </aside>
  );
}
