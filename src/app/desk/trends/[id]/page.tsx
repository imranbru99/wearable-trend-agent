import { notFound } from "next/navigation";
import { DirectionMark, PageIntro, TrendDisclaimer } from "@/components/ui";
import { FLAT_BAND, METRIC_LABEL, METRIC_UNIT, type Metric } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/dates";
import { directionSentence, formatAvg, formatDelta, formatWhenTime } from "@/lib/format";
import { can } from "@/lib/permissions";
import { isMetric } from "@/lib/trend";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function TrendDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const { id } = await params;
  const trend = await prisma.trend.findUnique({ where: { id }, include: { user: true } });
  if (!trend) notFound();
  if (trend.userId !== user.id && !can(user, "rows.read.all")) notFound();
  const metric = isMetric(trend.metric) ? trend.metric : null;
  const label = metric ? METRIC_LABEL[metric as Metric] : trend.metric;
  return (
    <div className="grid max-w-3xl gap-6">
      <PageIntro kicker={formatWhenTime(trend.createdAt)} title={label} lede={trend.user.email} />
      <p>
        <DirectionMark direction={trend.direction} />
      </p>
      <p className="leading-7">
        {metric ? directionSentence(metric, trend.direction, trend.delta) : `${trend.direction} by ${trend.delta}.`}
      </p>
      <dl className="grid gap-2 text-sm">
        <div className="flex justify-between border-b border-line py-2">
          <dt>Recent average</dt>
          <dd>{metric ? formatAvg(metric, trend.currentAvg) : trend.currentAvg} {metric ? METRIC_UNIT[metric] : ""}</dd>
        </div>
        <div className="flex justify-between border-b border-line py-2">
          <dt>Prior average</dt>
          <dd>{metric ? formatAvg(metric, trend.priorAvg) : trend.priorAvg}</dd>
        </div>
        <div className="flex justify-between border-b border-line py-2">
          <dt>Delta</dt>
          <dd>{metric ? formatDelta(metric, trend.delta) : trend.delta}</dd>
        </div>
        <div className="flex justify-between border-b border-line py-2">
          <dt>Flat band</dt>
          <dd>{metric ? FLAT_BAND[metric] : "—"}</dd>
        </div>
        <div className="flex justify-between border-b border-line py-2">
          <dt>Recent window</dt>
          <dd>
            {formatDay(trend.recentStart)} – {formatDay(trend.recentEnd)} ({trend.recentCount} rows)
          </dd>
        </div>
        <div className="flex justify-between border-b border-line py-2">
          <dt>Prior window</dt>
          <dd>
            {formatDay(trend.priorStart)} – {formatDay(trend.priorEnd)} ({trend.priorCount} rows)
          </dd>
        </div>
      </dl>
      <TrendDisclaimer />
    </div>
  );
}
