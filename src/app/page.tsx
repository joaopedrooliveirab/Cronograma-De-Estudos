"use client";

import { useMemo, useState } from "react";
import {
  QuestionsChart,
  RateChart,
  StudyTimeChart,
  SubjectDistributionChart,
} from "@/components/dashboard/Charts";
import { PeriodNav } from "@/components/dashboard/PeriodNav";
import { QuestionCards, StudyCards, TaskProgressCard } from "@/components/dashboard/StatCards";
import { PageHeader } from "@/components/ui/PageHeader";
import { useAppData } from "@/context/AppDataContext";
import { periodFor, shiftReference, type PeriodKind } from "@/lib/periods";
import {
  filterOptions,
  filterSessions,
  questionSeries,
  questionTotals,
  studySeries,
  studyStats,
  taskProgress,
} from "@/lib/stats";

export default function DashboardPage() {
  const { data } = useAppData();
  const [now] = useState(() => new Date());
  const [kind, setKind] = useState<PeriodKind>("week");
  const [reference, setReference] = useState(now);
  const [preparationId, setPreparationId] = useState("all");
  const [prepSubjectId, setPrepSubjectId] = useState("all");

  const period = useMemo(() => periodFor(kind, reference), [kind, reference]);

  // Indicadores históricos: dependem do período selecionado.
  const study = useMemo(
    () => studyStats(data.studyRecords, data.subjects, period),
    [data.studyRecords, data.subjects, period],
  );
  const studyPoints = useMemo(() => studySeries(data.studyRecords, period), [data.studyRecords, period]);

  const options = useMemo(
    () => filterOptions(data.preparations, data.prepSubjects, data.questionSessions),
    [data.preparations, data.prepSubjects, data.questionSessions],
  );
  const subjectOptions = options.subjects.filter(
    (s) => preparationId === "all" || s.preparationId === preparationId,
  );
  const sessions = useMemo(
    () => filterSessions(data.questionSessions, period, { preparationId, prepSubjectId }),
    [data.questionSessions, period, preparationId, prepSubjectId],
  );
  const questions = useMemo(() => questionTotals(sessions), [sessions]);
  const questionPoints = useMemo(() => questionSeries(sessions, period), [sessions, period]);

  // Progresso das tarefas: estado atual, independente do período.
  const tasks = useMemo(() => taskProgress(data.tasks), [data.tasks]);

  function changeKind(next: PeriodKind) {
    setKind(next);
    setReference(now);
  }

  const suffix = (deleted: boolean) => (deleted ? " (excluída)" : "");

  return (
    <>
      <PageHeader title="Dashboard" description="Sua dedicação aos estudos e seu desempenho nas questões." />
      <PeriodNav
        period={period}
        now={now}
        onKind={changeKind}
        onShift={(delta) => setReference((current) => shiftReference(kind, current, delta))}
        onToday={() => setReference(now)}
      />

      <section className="mb-8 space-y-4" aria-labelledby="dedication-title">
        <h2 id="dedication-title" className="section-title flex items-center gap-2 text-accent before:h-5 before:w-1 before:rounded-full before:bg-accent">
          Dedicação aos estudos
        </h2>
        <StudyCards stats={study} />
        <div className="grid gap-4 xl:grid-cols-2">
          <StudyTimeChart series={studyPoints} />
          <SubjectDistributionChart shares={study.bySubject} />
        </div>
        <TaskProgressCard done={tasks.done} pending={tasks.pending} />
      </section>

      <section className="space-y-4" aria-labelledby="questions-title">
        <h2 id="questions-title" className="section-title flex items-center gap-2 text-cyan before:h-5 before:w-1 before:rounded-full before:bg-cyan">
          Desempenho nas questões
        </h2>
        <div className="flex flex-wrap gap-3">
          <div>
            <label htmlFor="filter-prep" className="label">Preparação</label>
            <select
              id="filter-prep"
              className="input"
              value={preparationId}
              onChange={(e) => {
                setPreparationId(e.target.value);
                setPrepSubjectId("all");
              }}
            >
              <option value="all">Todas</option>
              {options.preparations.map((p) => (
                <option key={p.id} value={p.id}>{p.name}{suffix(p.deleted)}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="filter-subject" className="label">Matéria</label>
            <select
              id="filter-subject"
              className="input"
              value={prepSubjectId}
              onChange={(e) => setPrepSubjectId(e.target.value)}
            >
              <option value="all">Todas</option>
              {subjectOptions.map((s) => (
                <option key={s.id} value={s.id}>{s.name}{suffix(s.deleted)}</option>
              ))}
            </select>
          </div>
        </div>
        <QuestionCards stats={questions} />
        <div className="grid gap-4 xl:grid-cols-2">
          <QuestionsChart series={questionPoints} />
          <RateChart series={questionPoints} />
        </div>
      </section>
    </>
  );
}
