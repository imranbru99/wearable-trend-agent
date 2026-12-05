import { writeAudit } from "@/lib/audit";
import { JOB_TYPE, METRIC_LABEL } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { directionSentence } from "@/lib/format";
import { trendEnabled } from "@/lib/settings";
import { draftTrends, TrendError } from "@/lib/trend";

export { TrendError };

export async function recordWeek(userId: string, actorId: string | null) {
  if (!(await trendEnabled())) {
    throw new TrendError("trend-off", "trendEnabled is false. TREND_WEEK will not store a comparison.");
  }
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new TrendError("missing", "That account was not found.");
  const rows = await prisma.dayRow.findMany({ where: { userId }, orderBy: { day: "asc" } });
  const drafts = draftTrends(rows);
  const stored = [];
  for (const draft of drafts) {
    stored.push(
      await prisma.trend.create({
        data: { userId, ...draft },
      }),
    );
  }
  const summary = drafts.map((draft) => directionSentence(draft.metric, draft.direction, draft.delta)).join(" ");
  if (user.notifyOnTrend) {
    await prisma.notification.create({
      data: {
        userId,
        title: "Week comparison stored",
        body: `${summary} This is an average change, not a health reading.`,
      },
    });
  }
  await writeAudit(actorId, "trend.week", "User", userId, summary.slice(0, 2000));
  return { summary, userId, metrics: stored.map((row) => METRIC_LABEL[row.metric as keyof typeof METRIC_LABEL] ?? row.metric) };
}

export async function enqueueTrendWeek(input: { userId: string; createdById: string }) {
  if (!(await trendEnabled())) {
    throw new TrendError("trend-off", "trendEnabled is false. TREND_WEEK was not queued.");
  }
  const user = await prisma.user.findUnique({ where: { id: input.userId } });
  if (!user) throw new TrendError("missing", "That account was not found.");
  const existing = await prisma.job.findFirst({
    where: { type: JOB_TYPE, status: "pending", subjectId: input.userId },
  });
  if (existing) return existing;
  return prisma.job.create({
    data: {
      type: JOB_TYPE,
      payload: JSON.stringify({ userId: input.userId }),
      status: "pending",
      runAt: new Date(),
      subjectId: input.userId,
      createdById: input.createdById,
    },
  });
}

async function runJob(type: string, payload: string, actorId: string | null) {
  if (type !== JOB_TYPE) throw new Error(`No handler is registered for job type ${type}.`);
  let parsed: { userId?: string };
  try {
    parsed = JSON.parse(payload) as { userId?: string };
  } catch {
    throw new Error("Job payload is not valid JSON.");
  }
  if (!parsed.userId) throw new Error("TREND_WEEK payload needs userId.");
  return recordWeek(parsed.userId, actorId);
}

export async function processDueJobs(now = new Date()) {
  const due = await prisma.job.findMany({
    where: { status: "pending", runAt: { lte: now } },
    orderBy: { runAt: "asc" },
    take: 25,
  });
  const summary = { processed: 0, completed: 0, failed: 0 };

  for (const job of due) {
    const locked = await prisma.job.updateMany({
      where: { id: job.id, status: "pending" },
      data: { status: "processing", attempts: { increment: 1 } },
    });
    if (locked.count === 0) continue;
    summary.processed += 1;
    try {
      const result = await runJob(job.type, job.payload, job.createdById);
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "completed", result: result.summary.slice(0, 4000), lastError: "" },
      });
      summary.completed += 1;
    } catch (error) {
      const message = error instanceof Error ? error.message : "Job failed";
      await prisma.job.update({
        where: { id: job.id },
        data: { status: "failed", lastError: message.slice(0, 1000) },
      });
      summary.failed += 1;
    }
  }

  return summary;
}
