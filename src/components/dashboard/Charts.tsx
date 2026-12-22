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
import { CHART_ANIMATION_MS, COLOR, usePrefersReducedMotion } from "@/lib/theme";
import { formatDuration } from "@/lib/time";
import type { QuestionPoint, StudyPoint, SubjectShare } from "@/lib/stats";

const AXIS = { fill: COLOR.muted, fontSize: 12 };
const GRID = COLOR.border;

/** Props de animação dos gráficos: 400 ms, desligada com prefers-reduced-motion. */
function useChartAnimation() {
  const reduced = usePrefersReducedMotion();
  return { isAnimationActive: !reduced, animationDuration: CHART_ANIMATION_MS, animationEasing: "ease-out" as const };
}
const TOOLTIP = {
  contentStyle: { background: COLOR.surface, border: `1px solid ${COLOR.border}`, borderRadius: 10, color: COLOR.text, boxShadow: "var(--shadow-pop)" },
  labelStyle: { color: COLOR.text },
  itemStyle: { color: COLOR.text },
};

function ChartCard({ title, children, empty }: { title: string; children: React.ReactNode; empty?: boolean }) {
  return (
    <div className="card">
      <h3 className="section-title mb-4 text-base">{title}</h3>
      {empty ? <EmptyState>Sem registros neste período.</EmptyState> : <div className="h-64">{children}</div>}
    </div>
  );
}

export function StudyTimeChart({ series }: { series: StudyPoint[] }) {
  const animation = useChartAnimation();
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
            cursor={{ fill: COLOR.surface2 }}
            formatter={(value, _name, item) => [
              `${formatDuration(Number(value))} (${(item.payload as StudyPoint).pomodoros} Pomodoro(s))`,
              "Estudo",
            ]}
          />
          <Bar dataKey="minutes" fill={COLOR.taupe} radius={[6, 6, 0, 0]} {...animation} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function SubjectDistributionChart({ shares }: { shares: SubjectShare[] }) {
  const animation = useChartAnimation();
  return (
    <ChartCard title="Distribuição do tempo por matéria" empty={shares.length === 0}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie {...animation} data={shares} dataKey="minutes" nameKey="name" innerRadius={55} outerRadius={90} stroke={COLOR.surface}>
            {shares.map((share) => (
              <Cell key={share.key} fill={share.color} />
            ))}
          </Pie>
          <Tooltip {...TOOLTIP} formatter={(value) => formatDuration(Number(value))} />
          <Legend wrapperStyle={{ color: COLOR.muted, fontSize: 12 }} />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function QuestionsChart({ series }: { series: QuestionPoint[] }) {
  const animation = useChartAnimation();
  const empty = series.every((p) => p.correct + p.wrong === 0);
  return (
    <ChartCard title="Questões: acertos e erros" empty={empty}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={series}>
          <CartesianGrid stroke={GRID} vertical={false} />
          <XAxis dataKey="label" tick={AXIS} interval="preserveStartEnd" />
          <YAxis tick={AXIS} allowDecimals={false} width={40} />
          <Tooltip {...TOOLTIP} cursor={{ fill: COLOR.surface2 }} />
          <Legend wrapperStyle={{ color: COLOR.muted, fontSize: 12 }} />
          <Bar dataKey="correct" name="Acertos" stackId="q" fill={COLOR.success} {...animation} />
          <Bar dataKey="wrong" name="Erros" stackId="q" fill={COLOR.danger} radius={[6, 6, 0, 0]} {...animation} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function RateChart({ series }: { series: QuestionPoint[] }) {
  const animation = useChartAnimation();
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
            stroke={COLOR.accent}
            strokeWidth={2}
            dot={{ r: 3, fill: COLOR.accent }}
            connectNulls={false}
            {...animation}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
