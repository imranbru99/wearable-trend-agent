import Link from "next/link";
import { processJobsAction } from "@/server/admin-actions";
import { Empty, Flash, Ledger, PageIntro } from "@/components/ui";
import { btnPrimary } from "@/components/styles";
import { prisma } from "@/lib/db";
import { formatWhenTime, statusLabel } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { can, requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function JobsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const actor = await requirePermission("jobs.read");
  const query = await searchParams;
  const jobs = await prisma.job.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: { subject: true },
  });
  return (
    <div>
      <PageIntro kicker="Jobs" title="TREND_WEEK queue" lede="Due jobs run when someone with jobs.process asks. A future run time stays pending." />
      <Flash
        notice={firstQuery(query.notice)}
        processed={firstQuery(query.processed)}
        completed={firstQuery(query.completed)}
        failed={firstQuery(query.failed)}
      />
      {can(actor, "jobs.process") ? (
        <form action={processJobsAction} className="mb-6">
          <input type="hidden" name="back" value="/admin/jobs" />
          <button className={btnPrimary} type="submit">
            Run due jobs
          </button>
        </form>
      ) : null}
      {jobs.length === 0 ? (
        <Empty>The queue is empty.</Empty>
      ) : (
        <Ledger columns={["Created", "Account", "Status", "Run", "Attempts", ""]}>
          {jobs.map((job) => (
            <tr key={job.id}>
              <td>{formatWhenTime(job.createdAt)}</td>
              <td>{job.subject?.email || "—"}</td>
              <td>{statusLabel(job.status)}</td>
              <td>{formatWhenTime(job.runAt)}</td>
              <td>{job.attempts}</td>
              <td>
                <Link className="text-cyan" href={`/admin/jobs/${job.id}`}>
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
