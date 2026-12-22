"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { PrepSubjectList } from "@/components/preparations/PrepSubjectList";
import {
  PreparationForm,
  PreparationList,
  type ArchivedPreparation,
} from "@/components/preparations/PreparationList";
import { SessionForm } from "@/components/preparations/SessionForm";
import { SessionHistory } from "@/components/preparations/SessionHistory";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { useAppData } from "@/context/AppDataContext";
import type { QuestionSession } from "@/types";

export default function PreparationsPage() {
  const { data, actions } = useAppData();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingPrep, setEditingPrep] = useState(false);
  const [deletingPrep, setDeletingPrep] = useState(false);
  const [sessionForm, setSessionForm] = useState<{ session?: QuestionSession } | null>(null);

  // Preparações já excluídas que ainda têm sessões (histórico preservado, FR-018a).
  const archived = useMemo<ArchivedPreparation[]>(() => {
    const map = new Map<string, ArchivedPreparation>();
    for (const s of data.questionSessions) {
      if (!data.preparations.some((p) => p.id === s.preparationId)) {
        map.set(s.preparationId, { id: s.preparationId, name: s.preparationName });
      }
    }
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
  }, [data.preparations, data.questionSessions]);

  const preparation = data.preparations.find((p) => p.id === selectedId) ?? null;
  const archivedSelected = archived.find((p) => p.id === selectedId) ?? null;
  const sessions = data.questionSessions.filter((s) => s.preparationId === selectedId);
  const prepSubjectCount = preparation
    ? data.prepSubjects.filter((s) => s.preparationId === preparation.id).length
    : 0;

  return (
    <>
      <PageHeader
        title="Preparações"
        description="Concursos, certificações e provas, com as questões que você resolve em cada matéria."
      />
      <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
        <PreparationList selectedId={selectedId} archived={archived} onSelect={setSelectedId} />
        <div className="space-y-4">
          {!preparation && !archivedSelected && (
            <EmptyState>
              {data.preparations.length === 0
                ? "Crie sua primeira preparação para começar a registrar questões."
                : "Selecione uma preparação na lista."}
            </EmptyState>
          )}

          {preparation && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-xl font-semibold">{preparation.name}</h2>
                <div className="flex gap-1">
                  <button type="button" className="btn" onClick={() => setEditingPrep(true)}>
                    <Pencil size={16} /> Editar
                  </button>
                  <button type="button" className="btn btn-danger" onClick={() => setDeletingPrep(true)}>
                    <Trash2 size={16} /> Excluir
                  </button>
                </div>
              </div>
              <PrepSubjectList preparationId={preparation.id} />
              <div className="flex justify-end">
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={prepSubjectCount === 0}
                  onClick={() => setSessionForm({})}
                >
                  <Plus size={16} /> Registrar sessão de questões
                </button>
              </div>
              <SessionHistory sessions={sessions} onEdit={(session) => setSessionForm({ session })} />
            </>
          )}

          {archivedSelected && (
            <>
              <div>
                <h2 className="text-xl font-semibold">{archivedSelected.name}</h2>
                <p className="text-sm text-muted">
                  Preparação excluída. O histórico de questões foi mantido e segue nos indicadores.
                </p>
              </div>
              <SessionHistory sessions={sessions} />
            </>
          )}
        </div>
      </div>

      {preparation && editingPrep && (
        <PreparationForm preparation={preparation} onClose={() => setEditingPrep(false)} />
      )}
      {preparation && sessionForm && (
        <SessionForm preparation={preparation} session={sessionForm.session} onClose={() => setSessionForm(null)} />
      )}
      {preparation && deletingPrep && (
        <ConfirmDialog
          title={`Excluir “${preparation.name}”?`}
          onCancel={() => setDeletingPrep(false)}
          onConfirm={() => {
            actions.deletePreparation(preparation.id);
            setDeletingPrep(false);
            setSelectedId(sessions.length > 0 ? preparation.id : null);
          }}
        >
          <p>
            A preparação e suas {prepSubjectCount} matéria(s) serão removidas das listas. As sessões
            de questões já registradas ({sessions.length}) permanecem no histórico e nos indicadores.
          </p>
        </ConfirmDialog>
      )}
    </>
  );
}
