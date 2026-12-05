import { PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/dates";
import { requireDesk } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function ChartsPage() {
  await requireDesk();
  const [rows, trends] = await Promise.all([
    prisma.dayRow.findMany({ orderBy: { day: "asc" } }),
    prisma.trend.findMany(),
  ]);
  const counts = new Map<string, number>();
  for (const row of rows) {
    const key = formatDay(row.day);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const days = [...counts.entries()];
  const max = Math.max(1, ...days.map((entry) => entry[1]));
  const directions = { up: 0, down: 0, flat: 0 };
  for (const trend of trends) {
    if (trend.direction === "up" || trend.direction === "down" || trend.direction === "flat") {
      directions[trend.direction] += 1;
    }
  }
  return (
    <div className="grid gap-8">
      <PageIntro
        kicker="Charts"
        title="Volume on the rail"
        lede="Bars count how many day rows share a calendar date. The direction tally counts stored trend records. Neither chart is a health reading."
      />
      <section>
        <h2 className="font-display text-2xl">Rows per day</h2>
        <ul className="mt-4 grid gap-2">
          {days.map(([day, count]) => (
            <li key={day} className="grid grid-cols-[8rem_1fr_2rem] items-center gap-3 text-sm">
              <span>{day}</span>
              <span className="h-3 bg-soft">
                <span className="block h-3 bg-cyan" style={{ width: `${(count / max) * 100}%` }} />
              </span>
              <span>{count}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="grid gap-3 sm:grid-cols-3">
        {(["up", "down", "flat"] as const).map((direction) => (
          <article key={direction} className="border border-line bg-elev p-4">
            <p className="text-xs uppercase tracking-[0.14em] text-muted">{direction}</p>
            <p className="mt-2 font-display text-4xl text-cyan">{directions[direction]}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
