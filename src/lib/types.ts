import type { Metric } from "@/lib/constants";

export type AppRole = "ADMIN" | "STAFF" | "USER";

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  phone: string;
  address: string;
  wristNote: string;
  notifyOnTrend: boolean;
  role: AppRole;
  permissions: string[];
};

export type PageQuery = Record<string, string | string[] | undefined>;

export type TrendDraft = {
  metric: Metric;
  direction: "up" | "down" | "flat";
  delta: number;
  currentAvg: number;
  priorAvg: number;
  recentStart: Date;
  recentEnd: Date;
  priorStart: Date;
  priorEnd: Date;
  recentCount: number;
  priorCount: number;
};

export type DayPoint = {
  day: Date;
  steps: number;
  restingHr: number;
  sleepMinutes: number;
};
