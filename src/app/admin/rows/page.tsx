import Link from "next/link";
import { PasteForm } from "@/components/row-forms";
import { Empty, Flash, Ledger, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/dates";
import { can } from "@/lib/permissions";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminRowsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const actor = await requirePermission("rows.read.all");
  const query = await searchParams;
  const [rows, users] = await Promise.all([
    prisma.dayRow.findMany({ include: { user: true }, orderBy: { day: "desc" }, take: 80 }),
    prisma.user.findMany({ where: { active: true }, orderBy: { email: "asc" }, select: { id: true, email: true } }),
  ]);
  return (
    <div className="grid gap-8">
      <PageIntro kicker="Rows" title="Days across accounts" />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} line={firstQuery(query.line)} />
      {rows.length === 0 ? (
        <Empty>No day rows.</Empty>
      ) : (
        <Ledger columns={["Day", "Account", "Steps", "HR", "Sleep", ""]}>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{formatDay(row.day)}</td>
              <td>{row.user.email}</td>
              <td>{row.steps.toLocaleString("en-GB")}</td>
              <td>{row.restingHr}</td>
              <td>{row.sleepMinutes}</td>
              <td>
                <Link className="text-cyan" href={`/admin/rows/${row.id}`}>
                  Open
                </Link>
              </td>
            </tr>
          ))}
        </Ledger>
      )}
      {can(actor, "rows.write.all") ? (
        <section>
          <h2 className="mb-3 font-display text-2xl">Paste into an account</h2>
          <PasteForm fail="/admin/rows" users={users} userId={users[0]?.id} />
        </section>
      ) : null}
    </div>
  );
}
