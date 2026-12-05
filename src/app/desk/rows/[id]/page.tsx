import Link from "next/link";
import { notFound } from "next/navigation";
import { DeleteRowForm } from "@/components/row-forms";
import { Flash, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/dates";
import { formatWhenTime } from "@/lib/format";
import { can } from "@/lib/permissions";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function RowDetailPage({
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
  if (row.userId !== user.id && !can(user, "rows.read.all")) notFound();
  return (
    <div>
      <PageIntro kicker={row.source} title={formatDay(row.day)} lede="Stored numbers for this calendar day." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <dl className="grid max-w-lg gap-3 text-sm">
        <div className="flex justify-between border-b border-line py-2"><dt>Steps</dt><dd>{row.steps.toLocaleString("en-GB")}</dd></div>
        <div className="flex justify-between border-b border-line py-2"><dt>Resting heart rate</dt><dd>{row.restingHr} bpm</dd></div>
        <div className="flex justify-between border-b border-line py-2"><dt>Sleep minutes</dt><dd>{row.sleepMinutes}</dd></div>
        <div className="flex justify-between border-b border-line py-2"><dt>Note</dt><dd>{row.note || "—"}</dd></div>
        <div className="flex justify-between border-b border-line py-2"><dt>Updated</dt><dd>{formatWhenTime(row.updatedAt)}</dd></div>
      </dl>
      <p className="mt-6">
        <Link className="font-semibold text-cyan" href={`/desk/rows/${row.id}/edit`}>
          Edit this day
        </Link>
      </p>
      <DeleteRowForm id={row.id} back={`/desk/rows/${row.id}`} />
    </div>
  );
}
