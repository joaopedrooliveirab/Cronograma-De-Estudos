"use client";

import { SoundPanel } from "@/components/pomodoro/SoundPanel";
import { TaskList } from "@/components/pomodoro/TaskList";
import { TimerPanel } from "@/components/pomodoro/TimerPanel";
import { TimerSettings } from "@/components/pomodoro/TimerSettings";
import { PageHeader } from "@/components/ui/PageHeader";

export default function PomodoroPage() {
  return (
    <>
      <PageHeader
        title="Pomodoro"
        description="Estude em ciclos. Só ciclos de estudo concluídos contam; o descanso não entra no tempo estudado."
      />
      <div className="grid gap-4 xl:grid-cols-[1fr_380px]">
        <div className="space-y-4">
          <TimerPanel />
          <TaskList />
        </div>
        <div className="space-y-4">
          <TimerSettings />
          <SoundPanel />
        </div>
      </div>
    </>
  );
}
