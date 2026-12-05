import { FLAT_BAND, METRIC_LABEL, METRIC_UNIT, type Metric } from "@/lib/constants";

export function formatWhen(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatWhenTime(date: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
    hourCycle: "h23",
  }).format(date);
}

export function formatAvg(metric: Metric, value: number) {
  const digits = metric === "restingHr" ? 2 : 2;
  return value.toLocaleString("en-GB", { minimumFractionDigits: metric === "steps" ? 0 : digits, maximumFractionDigits: digits });
}

export function formatDelta(metric: Metric, delta: number) {
  const sign = delta > 0 ? "+" : "";
  return `${sign}${formatAvg(metric, delta)}`;
}

export function directionWord(direction: string) {
  if (direction === "up") return "Up";
  if (direction === "down") return "Down";
  if (direction === "flat") return "Flat";
  return direction;
}

export function directionSentence(metric: Metric, direction: string, delta: number) {
  const label = METRIC_LABEL[metric];
  const unit = METRIC_UNIT[metric];
  const change = `${formatDelta(metric, delta)} ${unit}`;
  if (direction === "flat") {
    return `${label} is flat. The recent average changed by ${change}, inside the flat band of ${FLAT_BAND[metric]} ${unit}.`;
  }
  const word = direction === "up" ? "up" : "down";
  return `${label} is ${word}. The recent average minus the prior average is ${change}.`;
}

export function featureLines(features: string) {
  return features
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function statusLabel(status: string) {
  if (status === "pending") return "Pending";
  if (status === "processing") return "Processing";
  if (status === "completed") return "Completed";
  if (status === "failed") return "Failed";
  return status;
}
