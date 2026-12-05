import Link from "next/link";
import { DirectionMark, Empty, Flash, FrozenBanner, Ledger, PageIntro } from "@/components/ui";
import { btnPrimary } from "@/components/styles";
import { METRICS, METRIC_LABEL } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/dates";
import { directionSentence } from "@/lib/format";
import { trendEnabled } from "@/lib/settings";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function DeskHome({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const user = await requireUser();
  const query = await searchParams;
  const [rows, trends, enabled, unread] = await Promise.all([
    prisma.dayRow.findMany({ where: { userId: user.id }, orderBy: { day: "desc" }, take: 7 }),
    prisma.trend.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 12 }),
    trendEnabled(),
    prisma.notification.count({ where: { userId: user.id, read: false } }),
  ]);
  const latest = METRICS.map((metric) => trends.find((trend) => trend.metric === metric) ?? null);

  return (
    <div className="grid gap-8">
      <PageIntro
        kicker={user.wristNote || "Personal rail"}
        title={`Hello, ${user.name.split(" ")[0]}`}
        lede="The latest stored comparison sits beside the seven newest rows. Paste when the watch export is ready."
      />
      <Flash notice={firstQuery(query.notice)} />
      <FrozenBanner on={enabled} />
      <p className="text-sm text-muted">{unread} unread notice{unread === 1 ? "" : "s"}.</p>
      <div className="flex flex-wrap gap-3">
        <Link className={btnPrimary} href="/desk/rows/paste">
          Paste rows
        </Link>
        <Link className="text-sm font-semibold text-cyan" href="/desk/trends">
          Open trends
        </Link>
      </div>
      <section className="grid gap-4 lg:grid-cols-3">
        {latest.map((trend, index) => (
          <article key={METRICS[index]} className="border border-line bg-elev p-4">
            <h2 className="font-display text-2xl">{METRIC_LABEL[METRICS[index]]}</h2>
            {trend ? (
              <>
                <p className="mt-3">
                  <DirectionMark direction={trend.direction} />
                </p>
                <p className="mt-3 text-sm leading-6">{directionSentence(METRICS[index], trend.direction, trend.delta)}</p>
              </>
            ) : (
              <p className="mt-3 text-sm text-muted">No stored comparison yet.</p>
            )}
          </article>
        ))}
      </section>
      {rows.length === 0 ? (
        <Empty>No day rows yet. Paste at least fourteen days if you want both windows full.</Empty>
      ) : (
        <Ledger columns={["Day", "Steps", "Resting HR", "Sleep min"]}>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={`/desk/rows/${row.id}`}>{formatDay(row.day)}</Link>
              </td>
              <td>{row.steps.toLocaleString("en-GB")}</td>
              <td>{row.restingHr}</td>
              <td>{row.sleepMinutes}</td>
            </tr>
          ))}
        </Ledger>
      )}
    </div>
  );
}
