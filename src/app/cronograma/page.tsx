"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { EntryForm } from "@/components/schedule/EntryForm";
import { WeekGrid } from "@/components/schedule/WeekGrid";
import { PageHeader } from "@/components/ui/PageHeader";
import { useAppData } from "@/context/AppDataContext";
import type { ScheduleEntry } from "@/types";

export default function SchedulePage() {
  const { data } = useAppData();
  const [editing, setEditing] = useState<ScheduleEntry | null>(null);
  const [creating, setCreating] = useState(false);

  return (
    <>
      <PageHeader
        title="Cronograma"
        description="Sua semana de segunda a domingo. Atividades de estudo têm a cor da matéria; compromissos pessoais aparecem tracejados."
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>
            <Plus size={16} /> Novo item
          </button>
        }
      />
      <WeekGrid entries={data.scheduleEntries} subjects={data.subjects} onSelect={setEditing} />
      {creating && <EntryForm onClose={() => setCreating(false)} />}
      {editing && <EntryForm entry={editing} onClose={() => setEditing(null)} />}
    </>
  );
}
