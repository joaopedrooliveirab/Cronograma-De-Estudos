"use client";

import { GraduationCap, Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { QuestionCards } from "@/components/dashboard/StatCards";
import { PrepSubjectList } from "@/components/preparations/PrepSubjectList";
import { PreparationForm } from "@/components/preparations/PreparationForm";
import { SessionForm } from "@/components/preparations/SessionForm";
import { SessionHistory } from "@/components/preparations/SessionHistory";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PageHeader } from "@/components/ui/PageHeader";
import { useAppData } from "@/context/AppDataContext";
import { questionTotals } from "@/lib/stats";
import { PREPARATION_KINDS, type QuestionSession } from "@/types";

interface ArchivedPreparation {
  id: string;
  name: string;
}

export default function PreparationsPage() {
  const { data, actions } = useAppData();
  const [chosenId, setChosenId] = useState<string | null>(null);
  const [creatingPrep, setCreatingPrep] = useState(false);
  const [editingPrep, setEditingPrep] = useState(false);
  const [deletingPrep, setDeletingPrep] = useState(false);
  const [sessionForm, setSessionForm] = useState<{ session?: QuestionSession; subjectId?: string } | null>(null);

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

  // Seleção derivada: a escolha do usuário, se ainda existir; senão a primeira disponível.
  const knownIds = [...data.preparations.map((p) => p.id), ...archived.map((p) => p.id)];
  const selectedId = chosenId && knownIds.includes(chosenId) ? chosenId : (knownIds[0] ?? null);

  const preparation = data.preparations.find((p) => p.id === selectedId) ?? null;
  const archivedSelected = archived.find((p) => p.id === selectedId) ?? null;
  const sessions = data.questionSessions.filter((s) => s.preparationId === selectedId);
  const totals = questionTotals(sessions);
  const prepSubjectCount = preparation
    ? data.prepSubjects.filter((s) => s.preparationId === preparation.id).length
    : 0;
  const kindLabel = preparation ? PREPARATION_KINDS.find((k) => k.value === preparation.kind)?.label : null;

  const newPrepButton = (
    <button type="button" className="btn btn-primary" onClick={() => setCreatingPrep(true)}>
      <Plus size={16} /> Nova preparação
    </button>
  );

  return (
    <>
      <PageHeader
        title="Preparações"
        description="Concursos, certificações e provas, com as questões que você resolve em cada matéria."
        actions={newPrepButton}
      />

      {knownIds.length === 0 ? (
        <div className="card flex flex-col items-center gap-4 px-6 py-14 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent/15 text-accent">
            <GraduationCap size={28} />
          </span>
          <div className="space-y-1">
            <h2 className="section-title">Nenhuma preparação ainda</h2>
            <p className="mx-auto max-w-md text-sm text-muted">
              Crie sua primeira preparação — um concurso, certificação ou prova — para cadastrar
              as matérias e registrar as questões que você resolve.
            </p>
          </div>
          {newPrepButton}
        </div>
      ) : (
        <div className="space-y-8">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div className="w-full sm:w-80">
              <label htmlFor="prep-select" className="label">Preparação</label>
              <select
                id="prep-select"
                className="input"
                value={selectedId ?? ""}
                onChange={(e) => setChosenId(e.target.value)}
              >
                {data.preparations.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
                {archived.length > 0 && (
                  <optgroup label="Excluídas (histórico)">
                    {archived.map((p) => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>
            {preparation && (
              <div className="flex items-center gap-2">
                {kindLabel && <span className="chip bg-blue/15 text-blue">{kindLabel}</span>}
                <button type="button" className="btn" onClick={() => setEditingPrep(true)}>
                  <Pencil size={16} /> Editar
                </button>
                <button type="button" className="btn btn-danger" onClick={() => setDeletingPrep(true)}>
                  <Trash2 size={16} /> Excluir
                </button>
              </div>
            )}
          </div>

          {archivedSelected && (
            <p className="rounded-2xl border border-border-strong bg-surface/60 p-4 text-sm text-muted">
              <strong className="text-text">{archivedSelected.name}</strong> foi excluída. O histórico
              de questões foi mantido e segue nos indicadores.
            </p>
          )}

          <section className="space-y-4" aria-labelledby="prep-totals-title">
            <h2 id="prep-totals-title" className="section-title flex items-center gap-2 text-cyan before:h-5 before:w-1 before:rounded-full before:bg-cyan">
              Desempenho geral
            </h2>
            <QuestionCards stats={totals} />
          </section>

          {preparation && (
            <PrepSubjectList
              preparationId={preparation.id}
              sessions={sessions}
              onRegister={(subjectId) => setSessionForm({ subjectId })}
            />
          )}

          <SessionHistory
            sessions={sessions}
            onEdit={preparation ? (session) => setSessionForm({ session }) : undefined}
          />
        </div>
      )}

      {creatingPrep && <PreparationForm onClose={() => setCreatingPrep(false)} />}
      {preparation && editingPrep && (
        <PreparationForm preparation={preparation} onClose={() => setEditingPrep(false)} />
      )}
      {preparation && sessionForm && (
        <SessionForm
          preparation={preparation}
          session={sessionForm.session}
          initialSubjectId={sessionForm.subjectId}
          onClose={() => setSessionForm(null)}
        />
      )}
      {preparation && deletingPrep && (
        <ConfirmDialog
          title={`Excluir “${preparation.name}”?`}
          onCancel={() => setDeletingPrep(false)}
          onConfirm={() => {
            actions.deletePreparation(preparation.id);
            setDeletingPrep(false);
            // Com histórico, a preparação segue selecionada como "excluída"; sem ele, cai na primeira disponível.
            setChosenId(sessions.length > 0 ? preparation.id : null);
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
