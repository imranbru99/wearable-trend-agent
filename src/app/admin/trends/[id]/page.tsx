import { notFound } from "next/navigation";
import { queueTrendAction } from "@/server/row-actions";
import { DirectionMark, PageIntro, TrendDisclaimer } from "@/components/ui";
import { btnPrimary } from "@/components/styles";
import { METRIC_LABEL, type Metric } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/dates";
import { directionSentence, formatAvg, formatDelta, formatWhenTime } from "@/lib/format";
import { isMetric } from "@/lib/trend";
import { can, requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminTrendPage({ params }: { params: Promise<{ id: string }> }) {
  const actor = await requirePermission("rows.read.all");
  const { id } = await params;
  const trend = await prisma.trend.findUnique({ where: { id }, include: { user: true } });
  if (!trend) notFound();
  const metric = isMetric(trend.metric) ? (trend.metric as Metric) : null;
  return (
    <div className="grid max-w-3xl gap-5">
      <PageIntro
        kicker={trend.user.email}
        title={metric ? METRIC_LABEL[metric] : trend.metric}
        lede={formatWhenTime(trend.createdAt)}
      />
      <p>
        <DirectionMark direction={trend.direction} />
      </p>
      <p className="leading-7">{metric ? directionSentence(metric, trend.direction, trend.delta) : trend.direction}</p>
      <p className="text-sm text-muted">
        Recent {metric ? formatAvg(metric, trend.currentAvg) : trend.currentAvg} · prior{" "}
        {metric ? formatAvg(metric, trend.priorAvg) : trend.priorAvg} · delta {metric ? formatDelta(metric, trend.delta) : trend.delta}
      </p>
      <p className="text-sm">
        {formatDay(trend.priorStart)} – {formatDay(trend.priorEnd)} ({trend.priorCount} rows), then {formatDay(trend.recentStart)} –{" "}
        {formatDay(trend.recentEnd)} ({trend.recentCount} rows).
      </p>
      <TrendDisclaimer />
      {can(actor, "jobs.process") ? (
        <form action={queueTrendAction}>
          <input type="hidden" name="userId" value={trend.userId} />
          <input type="hidden" name="back" value={`/admin/trends/${trend.id}`} />
          <button className={btnPrimary} type="submit">
            Queue another TREND_WEEK
          </button>
        </form>
      ) : null}
    </div>
  );
}
