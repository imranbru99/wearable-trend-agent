import Link from "next/link";
import { DirectionMark, PageIntro } from "@/components/ui";
import { btnGraphite, btnPrimary, panelClass } from "@/components/styles";
import { SAMPLE_ROWS } from "@/lib/constants";
import { utcDay } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { directionSentence, formatDelta } from "@/lib/format";
import { draftTrends } from "@/lib/trend";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const points = SAMPLE_ROWS.map((row) => ({ ...row, day: utcDay(row.day)! }));
  const drafts = draftTrends(points);
  const quotes = await prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" } });

  return (
    <div className="grid gap-12">
      <section className="grid gap-8 bg-graphite px-6 py-10 text-on-graphite lg:grid-cols-[1.3fr_0.7fr]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan">Graphite rail, cyan recent window</p>
          <h1 className="mt-3 font-display text-5xl leading-tight">Paste the week. Compare it with the week before.</h1>
          <p className="mt-4 max-w-xl leading-7 text-on-graphite/80">
            Traceweek keeps steps, resting heart rate, and sleep minutes you already exported. It averages the latest seven days and subtracts the average of the seven days before that. The result is up, down, or flat.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link className={btnPrimary} href="/register">
              Open a rail
            </Link>
            <Link className={btnGraphite} href="/method">
              Read the arithmetic
            </Link>
          </div>
        </div>
        <div className="border border-cyan/40 p-4">
          <p className="text-xs uppercase tracking-[0.16em] text-cyan">Published sample, 22 Nov–5 Dec 2026</p>
          <ul className="mt-4 grid gap-3">
            {drafts.map((draft) => (
              <li key={draft.metric} className="flex items-center justify-between gap-3 border-b border-white/10 pb-3">
                <span>{directionSentence(draft.metric, draft.direction, draft.delta)}</span>
                <DirectionMark direction={draft.direction} />
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-on-graphite/70">
            Steps {formatDelta("steps", drafts[0].delta)}. These figures are the demo rows, not a reading about a body.
          </p>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          ["Paste", "Copy a spreadsheet. One line is a day, then steps, resting heart rate, and sleep minutes."],
          ["Two windows", "The recent window ends on your latest day. The prior window is the seven dates before it."],
          ["A job, not a guess", "TREND_WEEK stores the comparison when trendEnabled is on. Staff cannot delete users or edit roles."],
        ].map(([title, copy]) => (
          <article key={title} className={panelClass}>
            <h2 className="font-display text-2xl">{title}</h2>
            <p className="mt-2 leading-7 text-muted">{copy}</p>
          </article>
        ))}
      </section>

      <PageIntro
        kicker="Voices"
        title="People who already have the export"
        lede="Quotes from the desk register. They describe the comparison, not a clinic."
      />
      <div className="grid gap-4 md:grid-cols-3">
        {quotes.map((quote) => (
          <blockquote key={quote.id} className={panelClass}>
            <p className="leading-7">{quote.quote}</p>
            <footer className="mt-4 text-sm text-muted">
              {quote.name}, {quote.role}
            </footer>
          </blockquote>
        ))}
      </div>
      <p>
        <Link className="font-semibold text-cyan" href="/disclaimer">
          Read the disclaimer before you treat a direction as anything but arithmetic.
        </Link>
      </p>
    </div>
  );
}
