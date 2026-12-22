"use client";

import { AlertTriangle } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { DataPanel } from "@/components/layout/DataPanel";
import { MiniTimer } from "@/components/layout/MiniTimer";
import { MobileNav } from "@/components/layout/MobileNav";
import { Sidebar } from "@/components/layout/Sidebar";
import { useAppData } from "@/context/AppDataContext";

function Banner({ children }: { children: ReactNode }) {
  return (
    <div
      role="alert"
      className="feedback-warning mb-4 flex items-start gap-3"
    >
      <AlertTriangle size={18} className="mt-0.5 shrink-0" />
      <div>{children}</div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { hydrated, blocked, blockedReason, stale, saveError } = useAppData();
  const [dataOpen, setDataOpen] = useState(false);
  const pathname = usePathname();

  let content: ReactNode;
  if (!hydrated) {
    content = <p className="text-muted">Carregando seus dados…</p>;
  } else if (blocked) {
    content = (
      <p className="text-muted">
        Esta página está indisponível enquanto os dados salvos estiverem ilegíveis. Abra “Dados e
        backup” para importar um backup.
      </p>
    );
  } else {
    // Em estado desatualizado, todos os controles que modificam dados ficam desabilitados.
    content = (
      <fieldset disabled={stale} className="m-0 min-w-0 border-0 p-0">
        <div key={pathname} className="animate-page">{children}</div>
      </fieldset>
    );
  }

  return (
    <>
      <Sidebar onOpenData={() => setDataOpen(true)} />
      <MobileNav onOpenData={() => setDataOpen(true)} />
      <main className="min-h-screen px-4 pb-24 pt-6 md:ml-(--sidebar-width) md:px-10 md:pb-10 md:pt-8">
        {blocked && (
          <Banner>
            <strong>Dados salvos ilegíveis.</strong> {blockedReason} O conteúdo original foi
            preservado e nada será salvo até você importar um backup em “Dados e backup”.
          </Banner>
        )}
        {stale && (
          <Banner>
            <strong>Os dados foram alterados em outra aba.</strong> Para não sobrescrever registros
            mais recentes, a edição está desabilitada.{" "}
            <button type="button" className="underline" onClick={() => window.location.reload()}>
              Recarregar a página
            </button>
          </Banner>
        )}
        {saveError && (
          <Banner>
            <strong>Não foi possível salvar.</strong> {saveError} Exporte um backup para não perder
            o que foi feito.
          </Banner>
        )}
        {content}
      </main>
      <MiniTimer />
      {dataOpen && <DataPanel onClose={() => setDataOpen(false)} />}
    </>
  );
}
