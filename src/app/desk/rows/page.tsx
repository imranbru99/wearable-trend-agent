import Link from "next/link";
import { Empty, Flash, Ledger, PageIntro } from "@/components/ui";
import { btnPrimary } from "@/components/styles";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/dates";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function RowsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const user = await requireUser();
  const query = await searchParams;
  const rows = await prisma.dayRow.findMany({ where: { userId: user.id }, orderBy: { day: "desc" } });
  return (
    <div>
      <PageIntro kicker="Rows" title="Every pasted day" lede="One row holds steps, resting heart rate, and sleep minutes for a calendar day." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <div className="mb-6 flex gap-3">
        <Link className={btnPrimary} href="/desk/rows/paste">
          Paste
        </Link>
        <Link className="text-sm font-semibold text-cyan" href="/desk/rows/new">
          Add one day
        </Link>
      </div>
      {rows.length === 0 ? (
        <Empty>The rail is empty.</Empty>
      ) : (
        <Ledger columns={["Day", "Steps", "Resting HR", "Sleep min", "Source", "Note"]}>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link href={`/desk/rows/${row.id}`}>{formatDay(row.day)}</Link>
              </td>
              <td>{row.steps.toLocaleString("en-GB")}</td>
              <td>{row.restingHr}</td>
              <td>{row.sleepMinutes}</td>
              <td>{row.source}</td>
              <td>{row.note}</td>
            </tr>
          ))}
        </Ledger>
      )}
    </div>
  );
}
