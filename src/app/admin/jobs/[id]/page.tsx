import { notFound } from "next/navigation";
import { PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhenTime, statusLabel } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function JobDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("jobs.read");
  const { id } = await params;
  const job = await prisma.job.findUnique({
    where: { id },
    include: { subject: true, createdBy: true },
  });
  if (!job) notFound();
  return (
    <div>
      <PageIntro kicker={job.type} title={statusLabel(job.status)} lede={job.subject?.email || "No subject account"} />
      <dl className="grid max-w-3xl gap-3 text-sm">
        <div><dt className="font-semibold">Run at</dt><dd>{formatWhenTime(job.runAt)}</dd></div>
        <div><dt className="font-semibold">Attempts</dt><dd>{job.attempts}</dd></div>
        <div><dt className="font-semibold">Created by</dt><dd>{job.createdBy?.email || "—"}</dd></div>
        <div><dt className="font-semibold">Payload</dt><dd className="font-mono">{job.payload}</dd></div>
        <div><dt className="font-semibold">Result</dt><dd className="leading-7">{job.result || "—"}</dd></div>
        <div><dt className="font-semibold">Last error</dt><dd>{job.lastError || "—"}</dd></div>
      </dl>
    </div>
  );
}
