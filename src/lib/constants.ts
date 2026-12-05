export const APP_ROLES = ["ADMIN", "STAFF", "USER"] as const;

export const METRICS = ["steps", "restingHr", "sleepMinutes"] as const;

export type Metric = (typeof METRICS)[number];

export const METRIC_LABEL: Record<Metric, string> = {
  steps: "Steps",
  restingHr: "Resting heart rate",
  sleepMinutes: "Sleep minutes",
};

export const METRIC_UNIT: Record<Metric, string> = {
  steps: "steps",
  restingHr: "bpm",
  sleepMinutes: "minutes",
};

export const FLAT_BAND: Record<Metric, number> = {
  steps: 200,
  restingHr: 1,
  sleepMinutes: 12,
};

export const JOB_TYPE = "TREND_WEEK";

export const DIRECTIONS = ["up", "down", "flat"] as const;

export const DISCLAIMER =
  "Traceweek stores steps, resting heart rate, and sleep minutes that you paste, then compares a recent seven-day average with the prior seven days. Up, down, and flat describe that arithmetic only. Flat means the change sits inside a fixed band: 200 steps, 1 beat per minute, or 12 sleep minutes. Traceweek does not diagnose a disease, does not estimate risk, and does not tell you to train, sleep, eat, or seek care differently. Questions about health belong with a clinician. The storage limits on the paste form exist to reject mistyped units. They are not healthy ranges.";

export const SAMPLE_ROWS: { day: string; steps: number; restingHr: number; sleepMinutes: number }[] = [
  { day: "2026-11-22", steps: 6420, restingHr: 63, sleepMinutes: 468 },
  { day: "2026-11-23", steps: 7104, restingHr: 62, sleepMinutes: 451 },
  { day: "2026-11-24", steps: 6880, restingHr: 64, sleepMinutes: 440 },
  { day: "2026-11-25", steps: 7340, restingHr: 61, sleepMinutes: 472 },
  { day: "2026-11-26", steps: 5910, restingHr: 63, sleepMinutes: 430 },
  { day: "2026-11-27", steps: 8022, restingHr: 62, sleepMinutes: 455 },
  { day: "2026-11-28", steps: 6555, restingHr: 63, sleepMinutes: 448 },
  { day: "2026-11-29", steps: 9100, restingHr: 62, sleepMinutes: 410 },
  { day: "2026-11-30", steps: 8840, restingHr: 63, sleepMinutes: 398 },
  { day: "2026-12-01", steps: 9720, restingHr: 62, sleepMinutes: 405 },
  { day: "2026-12-02", steps: 8455, restingHr: 63, sleepMinutes: 388 },
  { day: "2026-12-03", steps: 10110, restingHr: 62, sleepMinutes: 402 },
  { day: "2026-12-04", steps: 9360, restingHr: 62, sleepMinutes: 396 },
  { day: "2026-12-05", steps: 9904, restingHr: 63, sleepMinutes: 401 },
];
