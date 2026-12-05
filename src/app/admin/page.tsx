import Link from "next/link";
import { processJobsAction } from "@/server/admin-actions";
import { Flash, PageIntro } from "@/components/ui";
import { btnPrimary, panelClass } from "@/components/styles";
import { prisma } from "@/lib/db";
import { trendEnabled } from "@/lib/settings";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requireDesk } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminHome({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const user = await requireDesk();
  const query = await searchParams;
  const [people, rows, trends, pending, messages, enabled] = await Promise.all([
    prisma.user.count(),
    prisma.dayRow.count(),
    prisma.trend.count(),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.contactMessage.count(),
    trendEnabled(),
  ]);
  const cards = [
    ["Accounts", String(people)],
    ["Day rows", String(rows)],
    ["Stored trends", String(trends)],
    ["Pending jobs", String(pending)],
    ["Messages", String(messages)],
    ["trendEnabled", enabled ? "true" : "false"],
  ];
  return (
    <div>
      <PageIntro kicker={user.role} title="Office" lede="Counts for this install. Directions live on the trend list, with the disclaimer." />
      <Flash
        notice={firstQuery(query.notice)}
        processed={firstQuery(query.processed)}
        completed={firstQuery(query.completed)}
        failed={firstQuery(query.failed)}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([label, value]) => (
          <article key={label} className={panelClass}>
            <p className="text-xs uppercase tracking-[0.14em] text-muted">{label}</p>
            <p className="mt-2 font-display text-4xl text-cyan">{value}</p>
          </article>
        ))}
      </div>
      {user.permissions.includes("jobs.process") ? (
        <form action={processJobsAction} className="mt-8">
          <input type="hidden" name="back" value="/admin" />
          <button className={btnPrimary} type="submit">
            Run due jobs
          </button>
        </form>
      ) : null}
      <p className="mt-6 text-sm">
        <Link className="text-cyan" href="/admin/trends">
          Review trends
        </Link>
      </p>
    </div>
  );
}
