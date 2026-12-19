"use client";

import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { formatNumber, formatTaka } from "@/lib/format";

const monthLabel = (month: string) => new Date(`${month}-01T00:00:00`).toLocaleDateString("en-GB", { month: "short" });

type Point = { month: string } & Record<string, number | string>;

export function TrendChart({ data, field, label, money = false, kind = "area", color = 1 }: { data: Point[]; field: string; label: string; money?: boolean; kind?: "area" | "bar"; color?: 1 | 2 }) {
  const config = { [field]: { label, color: `var(--chart-${color})` } } satisfies ChartConfig;
  const format = (value: number) => (money ? formatTaka(value) : formatNumber(value));
  const total = data.reduce((sum, point) => sum + Number(point[field] ?? 0), 0);
  const axis = {
    x: <XAxis dataKey="month" tickFormatter={monthLabel} tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />,
    y: <YAxis tickLine={false} axisLine={false} width={money ? 64 : 32} fontSize={12} allowDecimals={false} tickFormatter={(value: number) => (money && value >= 1000 ? `৳${Math.round(value / 1000)}k` : String(value))} />,
    grid: <CartesianGrid vertical={false} strokeDasharray="3 3" />,
    tip: <ChartTooltip cursor={kind === "area"} content={<ChartTooltipContent labelFormatter={(value) => new Date(`${value}-01T00:00:00`).toLocaleDateString("en-GB", { month: "long", year: "numeric" })} formatter={(value) => <span className="font-semibold tabular-nums">{format(Number(value))}</span>} />} />,
  };
  return (
    <figure>
      <figcaption className="sr-only">
        {label} by month: {data.map((point) => `${monthLabel(point.month)} ${format(Number(point[field]))}`).join(", ")}
      </figcaption>
      <ChartContainer config={config} className="aspect-auto h-60 w-full">
        {kind === "area" ? (
          <AreaChart data={data} margin={{ left: 0, right: 8, top: 8 }}>
            {axis.grid}
            {axis.x}
            {axis.y}
            {axis.tip}
            <defs>
              <linearGradient id={`fill-${field}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={`var(--color-${field})`} stopOpacity={0.28} />
                <stop offset="95%" stopColor={`var(--color-${field})`} stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <Area dataKey={field} type="monotone" stroke={`var(--color-${field})`} strokeWidth={2} fill={`url(#fill-${field})`} activeDot={{ r: 5, strokeWidth: 2, stroke: "var(--card)" }} />
          </AreaChart>
        ) : (
          <BarChart data={data} margin={{ left: 0, right: 8, top: 8 }}>
            {axis.grid}
            {axis.x}
            {axis.y}
            {axis.tip}
            <Bar dataKey={field} fill={`var(--color-${field})`} radius={[4, 4, 0, 0]} maxBarSize={36} />
          </BarChart>
        )}
      </ChartContainer>
      <p className="mt-2 text-xs text-muted-foreground">
        {format(total)} over the last {data.length} months
      </p>
    </figure>
  );
}

export function PairedBars({ data, first, second }: { data: Point[]; first: { field: string; label: string }; second: { field: string; label: string } }) {
  const config = { [first.field]: { label: first.label, color: "var(--chart-1)" }, [second.field]: { label: second.label, color: "var(--chart-2)" } } satisfies ChartConfig;
  return (
    <figure>
      <figcaption className="sr-only">
        {data.map((point) => `${monthLabel(point.month)}: ${first.label} ${point[first.field]}, ${second.label} ${point[second.field]}`).join("; ")}
      </figcaption>
      <div className="mb-3 flex gap-4 text-xs">
        {[first, second].map((item, index) => (
          <span key={item.field} className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm" style={{ background: `var(--chart-${index + 1})` }} /> {item.label}
          </span>
        ))}
      </div>
      <ChartContainer config={config} className="aspect-auto h-56 w-full">
        <BarChart data={data} margin={{ left: 0, right: 8, top: 8 }} barGap={2}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis dataKey="month" tickFormatter={monthLabel} tickLine={false} axisLine={false} tickMargin={8} fontSize={12} />
          <YAxis tickLine={false} axisLine={false} width={28} fontSize={12} allowDecimals={false} />
          <ChartTooltip content={<ChartTooltipContent labelFormatter={(value) => new Date(`${value}-01T00:00:00`).toLocaleDateString("en-GB", { month: "long", year: "numeric" })} />} />
          <Bar dataKey={first.field} fill={`var(--color-${first.field})`} radius={[4, 4, 0, 0]} maxBarSize={22} />
          <Bar dataKey={second.field} fill={`var(--color-${second.field})`} radius={[4, 4, 0, 0]} maxBarSize={22} />
        </BarChart>
      </ChartContainer>
    </figure>
  );
}

export function BarList({ rows, money = false }: { rows: { label: string; value: number; hint?: string }[]; money?: boolean }) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  if (!rows.length) return <p className="py-6 text-center text-sm text-muted-foreground">No data yet.</p>;
  return (
    <ul className="space-y-3">
      {rows.map((row) => (
        <li key={row.label} title={`${row.label}: ${money ? formatTaka(row.value) : formatNumber(row.value)}`}>
          <div className="mb-1 flex justify-between gap-3 text-sm">
            <span className="truncate">{row.label}</span>
            <span className="font-semibold tabular-nums">
              {money ? formatTaka(row.value) : formatNumber(row.value)}
              {row.hint && <span className="ml-1 font-normal text-muted-foreground">{row.hint}</span>}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-chart-1" style={{ width: `${(row.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
