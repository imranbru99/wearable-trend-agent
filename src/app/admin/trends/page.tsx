import Link from "next/link";
import { DirectionMark, Empty, Ledger, PageIntro, TrendDisclaimer } from "@/components/ui";
import { METRIC_LABEL, type Metric } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatDelta, formatWhenTime } from "@/lib/format";
import { isMetric } from "@/lib/trend";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminTrendsPage() {
  await requirePermission("rows.read.all");
  const trends = await prisma.trend.findMany({
    include: { user: true },
    orderBy: { createdAt: "desc" },
    take: 60,
  });
  return (
    <div className="grid gap-6">
      <PageIntro kicker="Trends" title="Comparisons on file" lede="Each record keeps metric, direction, and delta from one TREND_WEEK run." />
      <TrendDisclaimer />
      {trends.length === 0 ? (
        <Empty>No trends stored.</Empty>
      ) : (
        <Ledger columns={["When", "Account", "Metric", "Direction", "Delta", ""]}>
          {trends.map((trend) => (
            <tr key={trend.id}>
              <td>{formatWhenTime(trend.createdAt)}</td>
              <td>{trend.user.email}</td>
              <td>{isMetric(trend.metric) ? METRIC_LABEL[trend.metric as Metric] : trend.metric}</td>
              <td>
                <DirectionMark direction={trend.direction} />
              </td>
              <td>{isMetric(trend.metric) ? formatDelta(trend.metric, trend.delta) : trend.delta}</td>
              <td>
                <Link className="text-cyan" href={`/admin/trends/${trend.id}`}>
                  Open
                </Link>
              </td>
            </tr>
          ))}
        </Ledger>
      )}
    </div>
  );
}
