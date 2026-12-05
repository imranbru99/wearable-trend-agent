import Link from "next/link";
import { Empty, Ledger, PageIntro } from "@/components/ui";
import { JOB_TYPE } from "@/lib/constants";
import { prisma } from "@/lib/db";
import { formatWhenTime, statusLabel } from "@/lib/format";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function DeskJobsPage() {
  const user = await requireUser();
  const jobs = await prisma.job.findMany({
    where: { OR: [{ subjectId: user.id }, { createdById: user.id }] },
    orderBy: { createdAt: "desc" },
    take: 40,
  });
  return (
    <div>
      <PageIntro kicker={JOB_TYPE} title="Jobs on your rail" lede="Pending work waits until its run time. The office processes due jobs." />
      {jobs.length === 0 ? (
        <Empty>No jobs yet. Saving rows queues one when trendEnabled is on.</Empty>
      ) : (
        <Ledger columns={["When", "Type", "Status", "Attempts", "Result"]}>
          {jobs.map((job) => (
            <tr key={job.id}>
              <td>{formatWhenTime(job.createdAt)}</td>
              <td>{job.type}</td>
              <td>{statusLabel(job.status)}</td>
              <td>{job.attempts}</td>
              <td>{job.result || job.lastError || "—"}</td>
            </tr>
          ))}
        </Ledger>
      )}
      <p className="mt-4 text-sm">
        <Link className="text-cyan" href="/desk/trends">
          Read stored trends
        </Link>
      </p>
    </div>
  );
}
