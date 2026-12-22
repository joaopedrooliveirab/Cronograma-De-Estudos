"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { SubjectForm } from "@/components/subjects/SubjectForm";
import { SubjectList } from "@/components/subjects/SubjectList";
import { PageHeader } from "@/components/ui/PageHeader";

export default function SubjectsPage() {
  const [creating, setCreating] = useState(false);
  return (
    <>
      <PageHeader
        title="Matérias"
        description="As matérias que você estuda, usadas no cronograma e no Pomodoro."
        actions={
          <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>
            <Plus size={16} /> Nova matéria
          </button>
        }
      />
      <SubjectList />
      {creating && <SubjectForm onClose={() => setCreating(false)} />}
    </>
  );
}
