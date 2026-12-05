import { deleteTestimonialAction, saveTestimonialAction } from "@/server/content-actions";
import { Field, Flash, PageIntro } from "@/components/ui";
import { btnDanger, btnPrimary, inputClass } from "@/components/styles";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function TestimonialsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const quotes = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="grid gap-8">
      <PageIntro kicker="Quotes" title="Voices on the home rail" />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      {quotes.map((quote) => (
        <form key={quote.id} action={saveTestimonialAction} className="grid gap-3 border border-line bg-elev p-4">
          <input type="hidden" name="id" value={quote.id} />
          <Field label="Name">
            <input className={inputClass} name="name" defaultValue={quote.name} required />
          </Field>
          <Field label="Role">
            <input className={inputClass} name="role" defaultValue={quote.role} required />
          </Field>
          <Field label="Quote">
            <textarea className={`${inputClass} min-h-24`} name="quote" defaultValue={quote.quote} required />
          </Field>
          <Field label="Sort">
            <input className={inputClass} name="sortOrder" defaultValue={quote.sortOrder} />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="published" value="yes" defaultChecked={quote.published} />
            Published
          </label>
          <button className={btnPrimary} type="submit">
            Save quote
          </button>
        </form>
      ))}
      {quotes.map((quote) => (
        <form key={`${quote.id}-delete`} action={deleteTestimonialAction} className="flex items-center gap-3">
          <input type="hidden" name="id" value={quote.id} />
          <input type="hidden" name="confirm" value="yes" />
          <button className={btnDanger} type="submit">
            Delete {quote.name}
          </button>
        </form>
      ))}
      <form action={saveTestimonialAction} className="grid max-w-xl gap-3">
        <h2 className="font-display text-2xl">New quote</h2>
        <Field label="Name">
          <input className={inputClass} name="name" required />
        </Field>
        <Field label="Role">
          <input className={inputClass} name="role" required />
        </Field>
        <Field label="Quote">
          <textarea className={`${inputClass} min-h-24`} name="quote" required />
        </Field>
        <Field label="Sort">
          <input className={inputClass} name="sortOrder" defaultValue="4" />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="published" value="yes" defaultChecked />
          Published
        </label>
        <button className={btnPrimary} type="submit">
          Add quote
        </button>
      </form>
    </div>
  );
}
