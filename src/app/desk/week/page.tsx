import { Empty, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { eachDay, formatDay } from "@/lib/dates";
import { windowsFor } from "@/lib/trend";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function WeekPage() {
  const user = await requireUser();
  const rows = await prisma.dayRow.findMany({ where: { userId: user.id }, orderBy: { day: "asc" } });
  if (rows.length === 0) {
    return (
      <div>
        <PageIntro kicker="Windows" title="Fourteen dates, two rails" />
        <Empty>Paste a day before the windows can be drawn.</Empty>
      </div>
    );
  }
  const latest = rows[rows.length - 1].day;
  const windows = windowsFor(latest);
  const byDay = new Map(rows.map((row) => [formatDay(row.day), row]));
  const priorDays = eachDay(windows.priorStart, windows.priorEnd);
  const recentDays = eachDay(windows.recentStart, windows.recentEnd);

  function column(title: string, days: Date[], tone: string) {
    return (
      <section className={`border border-line border-t-4 ${tone} bg-elev p-4`}>
        <h2 className="font-display text-2xl">{title}</h2>
        <ol className="mt-4 grid gap-2 text-sm">
          {days.map((day) => {
            const row = byDay.get(formatDay(day));
            return (
              <li key={formatDay(day)} className="grid grid-cols-[7rem_1fr] gap-2 border-b border-line py-2">
                <span>{formatDay(day)}</span>
                {row ? (
                  <span>
                    {row.steps.toLocaleString("en-GB")} steps · {row.restingHr} bpm · {row.sleepMinutes} min
                  </span>
                ) : (
                  <span className="text-muted">No row</span>
                )}
              </li>
            );
          })}
        </ol>
      </section>
    );
  }

  return (
    <div className="grid gap-6">
      <PageIntro
        kicker="Windows"
        title="Prior week beside the recent week"
        lede="Missing dates stay visible so you can see which averages are built from a short window. This page does not assign a direction."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        {column("Prior window", priorDays, "border-t-mist")}
        {column("Recent window", recentDays, "border-t-cyan")}
      </div>
    </div>
  );
}
