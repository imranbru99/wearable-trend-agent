import { DayForm } from "@/components/row-forms";
import { Flash, PageIntro } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function NewRowPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requireUser();
  const query = await searchParams;
  return (
    <div>
      <PageIntro kicker="New day" title="Write one row" lede="Use this when a single day needs correcting and you do not want to paste the week again." />
      <Flash error={firstQuery(query.error)} />
      <DayForm action="create" fail="/desk/rows/new" submitLabel="Save day" />
    </div>
  );
}
