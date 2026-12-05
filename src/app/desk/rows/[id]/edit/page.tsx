import { notFound } from "next/navigation";
import { DayForm } from "@/components/row-forms";
import { Flash, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/dates";
import { can } from "@/lib/permissions";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function EditRowPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const row = await prisma.dayRow.findUnique({ where: { id } });
  if (!row) notFound();
  if (row.userId !== user.id && !can(user, "rows.write.all")) notFound();
  return (
    <div>
      <PageIntro kicker="Edit" title={formatDay(row.day)} lede="Saving queues TREND_WEEK when the flag is on." />
      <Flash error={firstQuery(query.error)} />
      <DayForm
        action="update"
        fail={`/desk/rows/${row.id}/edit`}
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
    </div>
  );
}
