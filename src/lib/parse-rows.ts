import { utcDay } from "@/lib/dates";

export type ParsedRow = {
  day: string;
  steps: number;
  restingHr: number;
  sleepMinutes: number;
  note: string;
  line: number;
};

export type ParseFailure = { ok: false; error: string; line?: number };
export type ParseSuccess = { ok: true; rows: ParsedRow[] };

function wholeNumber(raw: string, min: number, max: number) {
  if (!/^\d+$/.test(raw)) return null;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < min || value > max) return null;
  return value;
}

export function parsePaste(text: string): ParseSuccess | ParseFailure {
  const lines = text.split(/\r?\n/);
  const rows: ParsedRow[] = [];
  const seen = new Map<string, number>();
  let headerSkipped = false;

  for (let index = 0; index < lines.length; index += 1) {
    const raw = lines[index].trim();
    if (!raw || raw.startsWith("#")) continue;
    if (!headerSkipped && !/^\d{4}-\d{2}-\d{2}\b/.test(raw)) {
      headerSkipped = true;
      continue;
    }
    headerSkipped = true;
    if (rows.length >= 60) return { ok: false, error: "paste-limit", line: index + 1 };

    const parts = raw.split(/[,;\t]| {2,}/).map((part) => part.trim());
    const line = index + 1;
    if (parts.length < 4 || parts.slice(0, 4).some((part) => part.length === 0)) {
      return { ok: false, error: "paste-line", line };
    }
    if (!utcDay(parts[0])) return { ok: false, error: "paste-day", line };
    const steps = wholeNumber(parts[1], 0, 100000);
    const restingHr = wholeNumber(parts[2], 30, 220);
    const sleepMinutes = wholeNumber(parts[3], 0, 1440);
    if (steps == null) return { ok: false, error: "paste-steps", line };
    if (restingHr == null) return { ok: false, error: "paste-hr", line };
    if (sleepMinutes == null) return { ok: false, error: "paste-sleep", line };
    if (seen.has(parts[0])) return { ok: false, error: "paste-repeat", line };
    seen.set(parts[0], line);
    rows.push({
      day: parts[0],
      steps,
      restingHr,
      sleepMinutes,
      note: parts.slice(4).join(" ").slice(0, 180),
      line,
    });
  }

  if (rows.length === 0) return { ok: false, error: "paste-empty" };
  return { ok: true, rows };
}
