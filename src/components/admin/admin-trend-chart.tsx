"use client";

import { useState, type MouseEvent } from "react";

import {
  formatCompact,
  formatCount,
  formatDayLabel,
  formatMoney,
} from "@/components/admin/admin.shared";
import { cn } from "@/lib/utils";
import type { AdminDashboardOverview } from "@/types";

type TrendMetric = "newUsers" | "newBookings" | "revenue";

const METRICS: {
  id: TrendMetric;
  label: string;
  color: string;
}[] = [
  { id: "newUsers", label: "New users", color: "#176b5b" },
  { id: "newBookings", label: "New bookings", color: "#5b8def" },
  { id: "revenue", label: "Revenue", color: "#d97706" },
];

const WIDTH = 720;
const HEIGHT = 280;
const PAD = { left: 48, right: 16, top: 16, bottom: 30 };
const TICKS = 4;

function niceCeiling(value: number): number {
  if (value <= 0) return 1;
  const magnitude = 10 ** Math.floor(Math.log10(value));
  const normalized = value / magnitude;
  const steps = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
  const step = steps.find((candidate) => normalized <= candidate) ?? 10;
  return step * magnitude;
}

/**
 * Daily trend chart for the admin overview. Pure SVG (no chart dependency):
 * one metric at a time via the toggle, hover crosshair + tooltip for exact
 * day values, and window total / daily average / peak summary stats.
 */
export function AdminTrendChart({
  trends,
}: {
  trends: AdminDashboardOverview["trends"];
}) {
  const [metric, setMetric] = useState<TrendMetric>("newUsers");
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const active = METRICS.find((item) => item.id === metric) ?? METRICS[0];
  const values = trends[metric];
  const labels = trends.labels;
  const count = Math.min(values.length, labels.length);

  const total = values.reduce((sum, value) => sum + value, 0);
  const peakIndex = values.reduce(
    (best, value, index) => (value > values[best] ? index : best),
    0,
  );
  const yMax = niceCeiling(Math.max(...values, 0) * 1.15);

  const plotWidth = WIDTH - PAD.left - PAD.right;
  const plotHeight = HEIGHT - PAD.top - PAD.bottom;
  const x = (index: number) =>
    count <= 1
      ? PAD.left + plotWidth / 2
      : PAD.left + (index / (count - 1)) * plotWidth;
  const y = (value: number) => PAD.top + (1 - value / yMax) * plotHeight;

  const linePath = values
    .map(
      (value, index) =>
        `${index === 0 ? "M" : "L"}${x(index).toFixed(1)},${y(value).toFixed(1)}`,
    )
    .join(" ");
  const areaPath = `${linePath} L${x(count - 1).toFixed(1)},${(PAD.top + plotHeight).toFixed(1)} L${x(0).toFixed(1)},${(PAD.top + plotHeight).toFixed(1)} Z`;

  const tickIndexes = [
    ...new Set(
      [0, count >> 2, count >> 1, (count * 3) >> 2, count - 1].filter(
        (index) => index >= 0 && index < count,
      ),
    ),
  ];

  const hoverValue = hoverIndex !== null ? values[hoverIndex] : undefined;
  const hoverPercent = hoverIndex !== null ? (x(hoverIndex) / WIDTH) * 100 : 0;

  const formatValue = (value: number) =>
    metric === "revenue" ? formatMoney(value) : formatCount(value);

  function handleMouseMove(event: MouseEvent<SVGSVGElement>) {
    if (count <= 1) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const viewX = ((event.clientX - rect.left) / rect.width) * WIDTH;
    const ratio = (viewX - PAD.left) / plotWidth;
    const index = Math.round(ratio * (count - 1));
    setHoverIndex(Math.min(count - 1, Math.max(0, index)));
  }

  return (
    <section className="rounded-2xl border border-[#dce5df] bg-white p-6 shadow-sm shadow-[#153b2f]/5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-[#172a25]">
            Activity trend
          </h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Last {trends.days} days (UTC)
          </p>
        </div>
        <fieldset className="flex rounded-full border border-[#dce5df] bg-[#f4f8f5] p-1">
          <legend className="sr-only">Trend metric</legend>
          {METRICS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={metric === item.id}
              onClick={() => {
                setMetric(item.id);
                setHoverIndex(null);
              }}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors",
                metric === item.id
                  ? "bg-[#176b5b] text-white shadow-sm"
                  : "text-[#527065] hover:text-[#172a25]",
              )}
            >
              {item.label}
            </button>
          ))}
        </fieldset>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        <TrendStat
          label={`Total ${active.label.toLowerCase()}`}
          value={formatValue(total)}
        />
        <TrendStat
          label="Daily average"
          value={formatValue(trends.days > 0 ? total / trends.days : 0)}
        />
        <TrendStat
          label="Peak day"
          value={`${formatValue(values[peakIndex] ?? 0)} · ${formatDayLabel(labels[peakIndex] ?? "")}`}
        />
      </div>

      <div className="relative mt-4">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="h-auto w-full"
          role="img"
          aria-label={`${active.label} trend for the last ${trends.days} days: total ${formatValue(total)}, peak ${formatValue(values[peakIndex] ?? 0)} on ${formatDayLabel(labels[peakIndex] ?? "")}`}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoverIndex(null)}
        >
          <defs>
            <linearGradient id="trend-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={active.color} stopOpacity={0.28} />
              <stop offset="100%" stopColor={active.color} stopOpacity={0.02} />
            </linearGradient>
          </defs>

          {Array.from({ length: TICKS + 1 }, (_, tick) => {
            const value = (yMax / TICKS) * tick;
            const tickY = y(value);
            return (
              <g key={`tick-${value}`}>
                <line
                  x1={PAD.left}
                  x2={WIDTH - PAD.right}
                  y1={tickY}
                  y2={tickY}
                  stroke={tick === 0 ? "#cfe0d6" : "#eef3f0"}
                  strokeWidth="1"
                />
                <text
                  x={PAD.left - 8}
                  y={tickY + 4}
                  textAnchor="end"
                  className="fill-[#7c8c85] text-[11px]"
                >
                  {formatCompact(value)}
                </text>
              </g>
            );
          })}

          {tickIndexes.map((index) => (
            <text
              key={labels[index]}
              x={x(index)}
              y={HEIGHT - 8}
              textAnchor={
                index === 0 ? "start" : index === count - 1 ? "end" : "middle"
              }
              className="fill-[#7c8c85] text-[11px]"
            >
              {formatDayLabel(labels[index] ?? "")}
            </text>
          ))}

          {count > 0 && (
            <>
              <path d={areaPath} fill="url(#trend-fill)" />
              <path
                d={linePath}
                fill="none"
                stroke={active.color}
                strokeWidth="2.5"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </>
          )}

          {hoverIndex !== null && hoverValue !== undefined && (
            <g>
              <line
                x1={x(hoverIndex)}
                x2={x(hoverIndex)}
                y1={PAD.top}
                y2={PAD.top + plotHeight}
                stroke={active.color}
                strokeWidth="1"
                strokeDasharray="3 3"
                opacity={0.6}
              />
              <circle
                cx={x(hoverIndex)}
                cy={y(hoverValue)}
                r="5"
                fill={active.color}
                stroke="#fff"
                strokeWidth="2"
              />
            </g>
          )}
        </svg>

        {hoverIndex !== null && hoverValue !== undefined && (
          <div
            className="pointer-events-none absolute top-0 z-10 -translate-y-2 rounded-lg bg-[#172a25] px-3 py-1.5 text-center shadow-lg"
            style={{
              left: `${hoverPercent}%`,
              transform: `translateX(${hoverPercent < 12 ? "-15%" : hoverPercent > 88 ? "-85%" : "-50%"})`,
            }}
          >
            <p className="text-[11px] font-medium text-white/70">
              {formatDayLabel(labels[hoverIndex] ?? "")}
            </p>
            <p className="text-sm font-semibold text-white">
              {formatValue(hoverValue)}
            </p>
          </div>
        )}

        {total === 0 && (
          <p className="pointer-events-none absolute inset-x-0 top-[42%] text-center text-sm text-muted-foreground">
            No {active.label.toLowerCase()} recorded in this window yet.
          </p>
        )}
      </div>
    </section>
  );
}

function TrendStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-[#f4f8f5] px-4 py-3">
      <p className="text-xs font-medium tracking-wide text-[#7c8c85] uppercase">
        {label}
      </p>
      <p className="mt-1 truncate text-[15px] font-semibold text-[#172a25]">
        {value}
      </p>
    </div>
  );
}
