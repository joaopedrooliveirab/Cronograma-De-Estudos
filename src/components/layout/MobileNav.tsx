"use client";

import { Database } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/components/layout/navItems";

export function MobileNav({ onOpenData }: { onOpenData: () => void }) {
  const pathname = usePathname();
  return (
    <nav
      data-surface="dark"
      className="fixed inset-x-0 bottom-0 z-40 flex bg-sidebar md:hidden"
      aria-label="Principal"
    >
      {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname === `${href}/`;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium transition-colors duration-(--dur-button) ${
              active ? "text-sidebar-text" : "text-sidebar-muted hover:text-sidebar-text"
            }`}
          >
            <Icon size={20} />
            {label}
          </Link>
        );
      })}
      <button
        type="button"
        onClick={onOpenData}
        className="flex flex-1 flex-col items-center gap-0.5 py-2 text-[10px] font-medium text-sidebar-muted transition-colors duration-(--dur-button) hover:text-sidebar-text"
      >
        <Database size={20} />
        Dados
      </button>
    </nav>
  );
}
