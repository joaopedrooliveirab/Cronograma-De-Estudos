"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EmptyState } from "@/components/ui/EmptyState";
import { formatDuration } from "@/lib/time";
import type { QuestionPoint, StudyPoint, SubjectShare } from "@/lib/stats";

const AXIS = { fill: "#9b9bc7", fontSize: 12 };
const GRID = "#2b2b55";
const TOOLTIP = {
  contentStyle: { background: "#14142b", border: "1px solid #2b2b55", borderRadius: 8, color: "#e9e9ff" },
  labelStyle: { color: "#e9e9ff" },
  itemStyle: { color: "#e9e9ff" },
};

function ChartCard({ title, children, empty }: { title: string; children: React.ReactNode; empty?: boolean }) {
  return (
    <div className="card">
      <h3 className="mb-3 font-semibold">{title}</h3>
      {empty ? <EmptyState>Sem registros neste período.</EmptyState> : <div className="h-64">{children}</div>}
    </div>
  );
}

export function StudyTimeChart({ series }: { series: StudyPoint[] }) {
  const empty = series.every((p) => p.minutes === 0);
  return (
    <ChartCard title="Tempo estudado" empty={empty}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={series}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="label" tick={AXIS} interval="preserveStartEnd" />
          <YAxis tick={AXIS} allowDecimals={false} unit=" min" width={64} />
          <Tooltip
            {...TOOLTIP}
            cursor={{ fill: "#1c1c3a" }}
            formatter={(value, _name, item) => [
              `${formatDuration(Number(value))} (${(item.payload as StudyPoint).pomodoros} Pomodoro(s))`,
              "Estudo",
            ]}
          />
          <Bar dataKey="minutes" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function SubjectDistributionChart({ shares }: { shares: SubjectShare[] }) {
  return (
    <ChartCard title="Distribuição do tempo por matéria" empty={shares.length === 0}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={shares} dataKey="minutes" nameKey="name" innerRadius={55} outerRadius={90} stroke="#14142b">
            {shares.map((share) => (
              <Cell key={share.key} fill={share.color} />
            ))}
          </Pie>
          <Tooltip {...TOOLTIP} formatter={(value) => formatDuration(Number(value))} />
          <Legend wrapperStyle={{ color: "#9b9bc7", fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function QuestionsChart({ series }: { series: QuestionPoint[] }) {
  const empty = series.every((p) => p.correct + p.wrong === 0);
  return (
    <ChartCard title="Questões: acertos e erros" empty={empty}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={series}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="label" tick={AXIS} interval="preserveStartEnd" />
          <YAxis tick={AXIS} allowDecimals={false} width={40} />
          <Tooltip {...TOOLTIP} cursor={{ fill: "#1c1c3a" }} />
          <Legend wrapperStyle={{ color: "#9b9bc7", fontSize: 12 }} />
          <Bar dataKey="correct" name="Acertos" stackId="q" fill="#22d3ee" />
          <Bar dataKey="wrong" name="Erros" stackId="q" fill="#8b5cf6" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function RateChart({ series }: { series: QuestionPoint[] }) {
  const empty = series.every((p) => p.rate === null);
  return (
    <ChartCard title="Evolução do aproveitamento" empty={empty}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={series}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="label" tick={AXIS} interval="preserveStartEnd" />
          <YAxis tick={AXIS} domain={[0, 100]} unit="%" width={48} />
          <Tooltip {...TOOLTIP} formatter={(value) => `${String(value).replace(".", ",")}%`} />
          <Line
            type="monotone"
            dataKey="rate"
            name="Aproveitamento"
            stroke="#22d3ee"
            strokeWidth={2}
            dot={{ r: 3, fill: "#22d3ee" }}
            connectNulls={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
