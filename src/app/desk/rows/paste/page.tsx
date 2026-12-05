import { PasteForm } from "@/components/row-forms";
import { Flash, PageIntro } from "@/components/ui";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function PastePage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requireUser();
  const query = await searchParams;
  return (
    <div>
      <PageIntro
        kicker="Paste"
        title="Drop a block of days"
        lede="A header is skipped. The same day later in the paste is refused. A day that already exists on your account is replaced."
      />
      <Flash error={firstQuery(query.error)} line={firstQuery(query.line)} notice={firstQuery(query.notice)} />
      <PasteForm fail="/desk/rows/paste" />
    </div>
  );
}
