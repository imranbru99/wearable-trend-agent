import { DISCLAIMER } from "@/lib/constants";
import { flashError, flashNotice, jobSummary } from "@/lib/flash";
import { directionWord } from "@/lib/format";

export function WeekMark() {
  const prior = [10, 16, 12, 18, 9, 15, 11];
  const recent = [18, 22, 16, 26, 20, 24, 21];
  return (
    <span className="inline-flex items-end gap-0.5" aria-hidden>
      {prior.map((height, index) => (
        <span key={`p-${index}`} className="w-1 bg-mist" style={{ height }} />
      ))}
      <span className="mx-0.5 h-7 w-px bg-cyan" />
      {recent.map((height, index) => (
        <span key={`r-${index}`} className="w-1 bg-cyan" style={{ height }} />
      ))}
    </span>
  );
}

export function PageIntro({ kicker, title, lede }: { kicker: string; title: string; lede?: string }) {
  return (
    <header className="mb-8 max-w-3xl">
      <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-cyan">
        <WeekMark />
        {kicker}
      </p>
      <h1 className="mt-3 font-display text-4xl leading-tight">{title}</h1>
      {lede ? <p className="mt-3 leading-7 text-muted">{lede}</p> : null}
    </header>
  );
}

export function Flash({
  error,
  notice,
  line,
  processed,
  completed,
  failed,
}: {
  error?: string;
  notice?: string;
  line?: string;
  processed?: string;
  completed?: string;
  failed?: string;
}) {
  const err = flashError(error, line);
  const note = flashNotice(notice);
  const jobs = jobSummary(processed, completed, failed);
  if (!err && !note && !jobs) return null;
  return (
    <div className="mb-6 grid gap-2">
      {err ? (
        <p role="alert" className="border-l-4 border-bad bg-soft px-4 py-3">
          {err}
        </p>
      ) : null}
      {note ? (
        <p role="status" className="border-l-4 border-cyan bg-soft px-4 py-3">
          {note}
        </p>
      ) : null}
      {jobs ? (
        <p role="status" className="border-l-4 border-cyan bg-soft px-4 py-3">
          {jobs}
        </p>
      ) : null}
    </div>
  );
}

export function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="font-semibold">{label}</span>
      {children}
      {hint ? <span className="text-muted">{hint}</span> : null}
    </label>
  );
}

export function DirectionMark({ direction }: { direction: string }) {
  const word = directionWord(direction);
  const cls =
    direction === "up"
      ? "bg-cyan text-on-cyan"
      : direction === "down"
        ? "bg-paper text-ink"
        : "border border-dashed border-cyan text-ink";
  return <span className={`inline-flex items-center px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${cls}`}>{word}</span>;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="border border-dashed border-line bg-elev px-4 py-6 text-muted">{children}</p>;
}

export function Paragraphs({ text }: { text: string }) {
  const parts = text
    .split(/\n\s*\n/)
    .map((part) => part.trim())
    .filter(Boolean);
  return (
    <div className="grid max-w-3xl gap-4 leading-7">
      {parts.map((part) => (
        <p key={part.slice(0, 48)}>{part}</p>
      ))}
    </div>
  );
}

export function TrendDisclaimer() {
  return (
    <aside className="border border-cyan bg-soft px-4 py-4" aria-label="Disclaimer">
      <h2 className="text-sm font-semibold uppercase tracking-[0.16em] text-cyan">Disclaimer</h2>
      <p className="mt-2 max-w-3xl leading-7">{DISCLAIMER}</p>
    </aside>
  );
}

export function FrozenBanner({ on }: { on: boolean }) {
  if (on) return null;
  return (
    <p className="border-l-4 border-cyan bg-soft px-4 py-3" role="status">
      trendEnabled is false. You can still read and save day rows. TREND_WEEK jobs are refused until an admin turns the flag on.
    </p>
  );
}

export function Ledger({ columns, children }: { columns: string[]; children: React.ReactNode }) {
  return (
    <div className="overflow-x-auto">
      <table className="ledger w-full min-w-[680px] border-collapse text-left text-sm">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
