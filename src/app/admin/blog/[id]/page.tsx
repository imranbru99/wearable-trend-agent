import { notFound } from "next/navigation";
import { deletePostAction, savePostAction } from "@/server/content-actions";
import { Field, Flash, PageIntro } from "@/components/ui";
import { btnDanger, btnPrimary, inputClass } from "@/components/styles";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function EditPostPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  await requirePermission("blog.write");
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <div>
      <PageIntro kicker="Journal" title={post.title} />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <form action={savePostAction} className="grid max-w-3xl gap-4">
        <input type="hidden" name="id" value={post.id} />
        <Field label="Title">
          <input className={inputClass} name="title" defaultValue={post.title} required />
        </Field>
        <Field label="Slug">
          <input className={inputClass} name="slug" defaultValue={post.slug} required />
        </Field>
        <Field label="Excerpt">
          <textarea className={`${inputClass} min-h-24`} name="excerpt" defaultValue={post.excerpt} required />
        </Field>
        <Field label="Body">
          <textarea className={`${inputClass} min-h-56`} name="content" defaultValue={post.content} required />
        </Field>
        <Field label="Author">
          <input className={inputClass} name="authorName" defaultValue={post.authorName} />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="published" value="yes" defaultChecked={post.published} />
          Published
        </label>
        <button className={btnPrimary} type="submit">
          Save note
        </button>
      </form>
      <form action={deletePostAction} className="mt-8 grid max-w-md gap-3">
        <input type="hidden" name="id" value={post.id} />
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="confirm" value="yes" required />
          Delete this note
        </label>
        <button className={btnDanger} type="submit">
          Delete
        </button>
      </form>
    </div>
  );
}
