import { notFound } from "next/navigation";
import { DayForm, DeleteRowForm } from "@/components/row-forms";
import { Flash, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/dates";
import { can } from "@/lib/permissions";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminRowPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  const actor = await requirePermission("rows.read.all");
  const { id } = await params;
  const query = await searchParams;
  const row = await prisma.dayRow.findUnique({ where: { id }, include: { user: true } });
  if (!row) notFound();
  return (
    <div>
      <PageIntro kicker={row.user.email} title={formatDay(row.day)} lede={`Source: ${row.source}`} />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      {can(actor, "rows.write.all") ? (
        <>
          <DayForm
            action="update"
            fail={`/admin/rows/${row.id}`}
            defaults={{
              id: row.id,
              day: formatDay(row.day),
              steps: row.steps,
              restingHr: row.restingHr,
              sleepMinutes: row.sleepMinutes,
              note: row.note,
            }}
            submitLabel="Update day"
          />
          <DeleteRowForm id={row.id} back={`/admin/rows/${row.id}`} />
        </>
      ) : (
        <p>
          {row.steps.toLocaleString("en-GB")} steps · {row.restingHr} bpm · {row.sleepMinutes} minutes
        </p>
      )}
    </div>
  );
}
