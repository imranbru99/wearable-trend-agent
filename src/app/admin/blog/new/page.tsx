import { savePostAction } from "@/server/content-actions";
import { Field, Flash, PageIntro } from "@/components/ui";
import { btnPrimary, inputClass } from "@/components/styles";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function NewPostPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const actor = await requirePermission("blog.write");
  const query = await searchParams;
  return (
    <div>
      <PageIntro kicker="Journal" title="New note" />
      <Flash error={firstQuery(query.error)} />
      <form action={savePostAction} className="grid max-w-3xl gap-4">
        <Field label="Title">
          <input className={inputClass} name="title" required />
        </Field>
        <Field label="Slug" hint="Leave blank to build one from the title.">
          <input className={inputClass} name="slug" />
        </Field>
        <Field label="Excerpt">
          <textarea className={`${inputClass} min-h-24`} name="excerpt" required />
        </Field>
        <Field label="Body" hint="Separate paragraphs with a blank line.">
          <textarea className={`${inputClass} min-h-56`} name="content" required />
        </Field>
        <Field label="Author">
          <input className={inputClass} name="authorName" defaultValue={actor.name} />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="published" value="yes" defaultChecked />
          Published
        </label>
        <button className={btnPrimary} type="submit">
          Save note
        </button>
      </form>
    </div>
  );
}
