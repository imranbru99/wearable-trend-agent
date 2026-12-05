import Link from "next/link";
import { DirectionMark, Empty, Ledger, PageIntro, TrendDisclaimer } from "@/components/ui";
import { METRIC_LABEL, METRIC_UNIT, type Metric } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/dates";
import { directionSentence, formatAvg } from "@/lib/format";
import { requireUser } from "@/server/session";

export async function MetricRail({ metric }: { metric: Metric }) {
  const user = await requireUser();
  const [rows, trend] = await Promise.all([
    prisma.dayRow.findMany({ where: { userId: user.id }, orderBy: { day: "desc" }, take: 21 }),
    prisma.trend.findFirst({ where: { userId: user.id, metric }, orderBy: { createdAt: "desc" } }),
  ]);
  return (
    <div className="grid gap-6">
      <PageIntro
        kicker={METRIC_UNIT[metric]}
        title={METRIC_LABEL[metric]}
        lede="The numbers you stored, and the latest comparison of this metric against the prior seven days."
      />
      {trend ? (
        <div className="grid gap-3">
          <p>
            <DirectionMark direction={trend.direction} />
          </p>
          <p className="leading-7">{directionSentence(metric, trend.direction, trend.delta)}</p>
          <p className="text-sm text-muted">
            Recent {formatAvg(metric, trend.currentAvg)} from {trend.recentCount} rows. Prior {formatAvg(metric, trend.priorAvg)} from {trend.priorCount} rows.
          </p>
          <Link className="text-sm font-semibold text-cyan" href={`/desk/trends/${trend.id}`}>
            Open the trend record
          </Link>
        </div>
      ) : (
        <Empty>No stored trend for this metric yet.</Empty>
      )}
      <TrendDisclaimer />
      {rows.length === 0 ? (
        <Empty>No rows yet.</Empty>
      ) : (
        <Ledger columns={["Day", METRIC_LABEL[metric], "Note"]}>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={`/desk/rows/${row.id}`}>{formatDay(row.day)}</Link>
              </td>
              <td>{row[metric].toLocaleString("en-GB")}</td>
              <td>{row.note}</td>
            </tr>
          ))}
        </Ledger>
      )}
    </div>
  );
}
