"use client";

import { Check, Crosshair, Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { TaskForm } from "@/components/pomodoro/TaskForm";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAppData } from "@/context/AppDataContext";
import { usePomodoro } from "@/context/PomodoroContext";
import { pomodorosByTask } from "@/lib/stats";
import { FALLBACK_SUBJECT_COLOR } from "@/lib/theme";
import type { Task } from "@/types";

export function TaskList() {
  const { data, actions } = useAppData();
  const timer = usePomodoro();
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);
  const done = useMemo(() => pomodorosByTask(data.studyRecords), [data.studyRecords]);
  const locked = timer.status !== "idle";

  const ordered = [...data.tasks].sort((a, b) => Number(a.status === "done") - Number(b.status === "done"));

  return (
    <section className="card space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="section-title">Tarefas</h2>
        <button type="button" className="btn btn-primary" onClick={() => setCreating(true)}>
          <Plus size={16} /> Nova tarefa
        </button>
      </div>
      {ordered.length === 0 ? (
        <EmptyState>Nenhuma tarefa. Crie uma para acompanhar seus Pomodoros por assunto.</EmptyState>
      ) : (
        <ul className="space-y-2">
          {ordered.map((task) => {
            const subject = data.subjects.find((s) => s.id === task.subjectId);
            const count = done[task.id] ?? 0;
            const isDone = task.status === "done";
            const selected = timer.task?.id === task.id;
            return (
              <li
                key={task.id}
                className={`group flex items-center gap-3 rounded-xl border bg-bg/60 px-3.5 py-3 transition duration-200 hover:bg-surface-2/60 ${
                  selected ? "border-accent shadow-md shadow-accent/10" : "border-border hover:border-border-strong"
                } ${isDone ? "opacity-70" : ""}`}
              >
                <span
                  className="h-3 w-3 shrink-0 rounded-full ring-4 ring-white/5"
                  style={{ backgroundColor: subject?.color ?? FALLBACK_SUBJECT_COLOR }}
                  title={subject?.name}
                />
                <div className="min-w-0 flex-1">
                  <p className={`truncate text-sm font-medium ${isDone ? "text-muted line-through" : ""}`}>
                    {task.description}
                  </p>
                  <p className="truncate text-xs text-muted">{subject?.name}</p>
                  <div className="mt-2 flex items-center gap-2">
                    <div
                      className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2"
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={task.estimatedPomodoros}
                      aria-valuenow={Math.min(count, task.estimatedPomodoros)}
                      aria-label={`Pomodoros de “${task.description}”`}
                    >
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          count > task.estimatedPomodoros
                            ? "bg-warning"
                            : isDone
                              ? "bg-success"
                              : "bg-gradient-to-r from-accent to-cyan"
                        }`}
                        style={{ width: `${Math.min(100, (count / task.estimatedPomodoros) * 100)}%` }}
                      />
                    </div>
                    <span className="shrink-0 text-xs tabular-nums text-muted">
                      <strong className={count > task.estimatedPomodoros ? "text-warning" : "text-text"}>{count}</strong> de{" "}
                      {task.estimatedPomodoros} Pomodoro(s)
                    </span>
                  </div>
                </div>
                {!isDone && (
                  <button
                    type="button"
                    className="btn-icon"
                    disabled={locked}
                    aria-label={`Estudar “${task.description}”`}
                    title="Usar no temporizador"
                    onClick={() => timer.selectTask(task)}
                  >
                    <Crosshair size={16} />
                  </button>
                )}
                {!isDone && (
                  <button
                    type="button"
                    className="btn-icon"
                    aria-label={`Concluir “${task.description}”`}
                    title="Concluir"
                    onClick={() => actions.updateTask({ ...task, status: "done" })}
                  >
                    <Check size={16} />
                  </button>
                )}
                <button type="button" className="btn-icon" aria-label={`Editar “${task.description}”`} onClick={() => setEditing(task)}>
                  <Pencil size={16} />
                </button>
                <button type="button" className="btn-icon" aria-label={`Excluir “${task.description}”`} onClick={() => setDeleting(task)}>
                  <Trash2 size={16} />
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {creating && <TaskForm onClose={() => setCreating(false)} />}
      {editing && <TaskForm task={editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmDialog
          title="Excluir tarefa?"
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            actions.deleteTask(deleting.id);
            setDeleting(null);
          }}
        >
          <p>“{deleting.description}” será removida. Os Pomodoros já registrados continuam no histórico.</p>
        </ConfirmDialog>
      )}
    </section>
  );
}
