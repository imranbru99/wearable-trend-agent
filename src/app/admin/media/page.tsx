import { deleteMediaAction, saveMediaAction } from "@/server/content-actions";
import { Field, Flash, PageIntro } from "@/components/ui";
import { btnDanger, btnPrimary, inputClass } from "@/components/styles";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function MediaPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div className="grid gap-8">
      <PageIntro kicker="Media" title="Files on the public path" lede="Register a path that already exists under /media. This form does not upload a binary." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <ul className="grid gap-3">
        {assets.map((asset) => (
          <li key={asset.id} className="flex flex-wrap items-center justify-between gap-3 border border-line bg-elev px-4 py-3">
            <div>
              <p className="font-semibold">{asset.name}</p>
              <p className="text-sm text-muted">
                {asset.path} · {asset.mime}
              </p>
              <p className="text-sm">{asset.note}</p>
            </div>
            <form action={deleteMediaAction}>
              <input type="hidden" name="id" value={asset.id} />
              <input type="hidden" name="confirm" value="yes" />
              <button className={btnDanger} type="submit">
                Remove
              </button>
            </form>
          </li>
        ))}
      </ul>
      <form action={saveMediaAction} className="grid max-w-xl gap-4">
        <Field label="Name">
          <input className={inputClass} name="name" required />
        </Field>
        <Field label="Path" hint="Example: /media/week-rail.svg">
          <input className={inputClass} name="path" required />
        </Field>
        <Field label="Mime">
          <input className={inputClass} name="mime" defaultValue="image/svg+xml" required />
        </Field>
        <Field label="Note">
          <input className={inputClass} name="note" />
        </Field>
        <button className={btnPrimary} type="submit">
          Add media row
        </button>
      </form>
    </div>
  );
}
