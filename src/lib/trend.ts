import { FLAT_BAND, METRICS, type Metric } from "@/lib/constants";
import type { DayPoint, TrendDraft } from "@/lib/types";
import { addUtcDays, startOfUtcDay } from "@/lib/dates";

export class TrendError extends Error {
  code: string;

  constructor(code: string, message: string) {
    super(message);
    this.code = code;
  }
}

export function round2(value: number) {
  return Math.round(value * 100) / 100;
}

export function average(values: number[]) {
  if (values.length === 0) return null;
  const sum = values.reduce((total, value) => total + value, 0);
  return sum / values.length;
}

export function windowsFor(end: Date) {
  const recentEnd = startOfUtcDay(end);
  const recentStart = addUtcDays(recentEnd, -6);
  const priorEnd = addUtcDays(recentStart, -1);
  const priorStart = addUtcDays(priorEnd, -6);
  return { recentStart, recentEnd, priorStart, priorEnd };
}

export function directionFor(metric: Metric, delta: number): "up" | "down" | "flat" {
  if (Math.abs(delta) < FLAT_BAND[metric]) return "flat";
  return delta > 0 ? "up" : "down";
}

function inWindow(day: Date, start: Date, end: Date) {
  const time = startOfUtcDay(day).getTime();
  return time >= start.getTime() && time <= end.getTime();
}

export function draftTrends(rows: DayPoint[]): TrendDraft[] {
  if (rows.length === 0) {
    throw new TrendError("empty-log", "Add day rows before asking for a week comparison.");
  }
  const latest = rows.reduce((max, row) => (row.day.getTime() > max.getTime() ? startOfUtcDay(row.day) : max), startOfUtcDay(rows[0].day));
  const windows = windowsFor(latest);
  const recent = rows.filter((row) => inWindow(row.day, windows.recentStart, windows.recentEnd));
  const prior = rows.filter((row) => inWindow(row.day, windows.priorStart, windows.priorEnd));
  if (recent.length === 0 || prior.length === 0) {
    throw new TrendError(
      "short-window",
      "Each seven-day window needs at least one pasted row. The recent window is the latest day and the six days before it. The prior window is the seven days before that.",
    );
  }

  return METRICS.map((metric) => {
    const currentAvg = round2(average(recent.map((row) => row[metric])) ?? 0);
    const priorAvg = round2(average(prior.map((row) => row[metric])) ?? 0);
    const delta = round2(currentAvg - priorAvg);
    return {
      metric,
      direction: directionFor(metric, delta),
      delta,
      currentAvg,
      priorAvg,
      recentStart: windows.recentStart,
      recentEnd: windows.recentEnd,
      priorStart: windows.priorStart,
      priorEnd: windows.priorEnd,
      recentCount: recent.length,
      priorCount: prior.length,
    };
  });
}

export function isMetric(value: string): value is Metric {
  return (METRICS as readonly string[]).includes(value);
}
