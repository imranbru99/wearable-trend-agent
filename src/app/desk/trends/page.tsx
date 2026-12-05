import Link from "next/link";
import { queueTrendAction } from "@/server/row-actions";
import { DirectionMark, Empty, Flash, FrozenBanner, Ledger, PageIntro, TrendDisclaimer } from "@/components/ui";
import { btnPrimary } from "@/components/styles";
import { METRIC_LABEL, type Metric } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/dates";
import { formatAvg, formatDelta, formatWhenTime } from "@/lib/format";
import { trendEnabled } from "@/lib/settings";
import type { PageQuery } from "@/lib/types";
import { isMetric } from "@/lib/trend";
import { firstQuery } from "@/lib/validators";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function TrendsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const user = await requireUser();
  const query = await searchParams;
  const [trends, enabled] = await Promise.all([
    prisma.trend.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 30 }),
    trendEnabled(),
  ]);
  return (
    <div className="grid gap-6">
      <PageIntro
        kicker="Trends"
        title="Stored week comparisons"
        lede="Each row is one metric from one TREND_WEEK run. Direction is recent average minus prior average."
      />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <FrozenBanner on={enabled} />
      <TrendDisclaimer />
      <form action={queueTrendAction}>
        <input type="hidden" name="back" value="/desk/trends" />
        <button className={btnPrimary} type="submit">
          Queue TREND_WEEK
        </button>
      </form>
      {trends.length === 0 ? (
        <Empty>No comparison is stored yet. Paste two windows, then queue the job and run it from the office.</Empty>
      ) : (
        <Ledger columns={["When", "Metric", "Direction", "Delta", "Recent", "Prior", "Rows"]}>
          {trends.map((trend) => (
            <tr key={trend.id}>
              <td>
                <Link href={`/desk/trends/${trend.id}`}>{formatWhenTime(trend.createdAt)}</Link>
              </td>
              <td>{isMetric(trend.metric) ? METRIC_LABEL[trend.metric as Metric] : trend.metric}</td>
              <td>
                <DirectionMark direction={trend.direction} />
              </td>
              <td>{isMetric(trend.metric) ? formatDelta(trend.metric, trend.delta) : trend.delta}</td>
              <td>{isMetric(trend.metric) ? formatAvg(trend.metric, trend.currentAvg) : trend.currentAvg}</td>
              <td>{isMetric(trend.metric) ? formatAvg(trend.metric, trend.priorAvg) : trend.priorAvg}</td>
              <td>
                {trend.recentCount}/7 · {trend.priorCount}/7
                <span className="block text-xs text-muted">
                  {formatDay(trend.recentStart)} – {formatDay(trend.recentEnd)}
                </span>
              </td>
            </tr>
          ))}
        </Ledger>
      )}
    </div>
  );
}
