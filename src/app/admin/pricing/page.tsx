import { deletePlanAction, savePlanAction } from "@/server/content-actions";
import { Field, Flash, PageIntro } from "@/components/ui";
import { btnDanger, btnPrimary, inputClass } from "@/components/styles";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function PricingAdminPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div className="grid gap-8">
      <PageIntro kicker="Plans" title="Price labels" lede="These labels appear on the public pricing page. This install does not charge a card." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      {plans.map((plan) => (
        <form key={plan.id} action={savePlanAction} className="grid gap-3 border border-line bg-elev p-4">
          <input type="hidden" name="id" value={plan.id} />
          <Field label="Name">
            <input className={inputClass} name="name" defaultValue={plan.name} required />
          </Field>
          <Field label="Price" hint="Digits only, such as 0, 18, or 42.">
            <input className={inputClass} name="price" defaultValue={plan.price} required />
          </Field>
          <Field label="Period">
            <input className={inputClass} name="period" defaultValue={plan.period} />
          </Field>
          <Field label="Description">
            <textarea className={`${inputClass} min-h-20`} name="description" defaultValue={plan.description} required />
          </Field>
          <Field label="Features" hint="One feature per line.">
            <textarea className={`${inputClass} min-h-28`} name="features" defaultValue={plan.features} required />
          </Field>
          <Field label="Sort">
            <input className={inputClass} name="sortOrder" defaultValue={plan.sortOrder} />
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="highlighted" value="yes" defaultChecked={plan.highlighted} />
            Highlighted
          </label>
          <button className={btnPrimary} type="submit">
            Save plan
          </button>
        </form>
      ))}
      {plans.map((plan) => (
        <form key={`${plan.id}-delete`} action={deletePlanAction}>
          <input type="hidden" name="id" value={plan.id} />
          <input type="hidden" name="confirm" value="yes" />
          <button className={btnDanger} type="submit">
            Delete {plan.name}
          </button>
        </form>
      ))}
      <form action={savePlanAction} className="grid max-w-xl gap-3">
        <h2 className="font-display text-2xl">New plan</h2>
        <Field label="Name">
          <input className={inputClass} name="name" required />
        </Field>
        <Field label="Price">
          <input className={inputClass} name="price" required />
        </Field>
        <Field label="Period">
          <input className={inputClass} name="period" defaultValue="month" />
        </Field>
        <Field label="Description">
          <textarea className={`${inputClass} min-h-20`} name="description" required />
        </Field>
        <Field label="Features">
          <textarea className={`${inputClass} min-h-24`} name="features" required />
        </Field>
        <Field label="Sort">
          <input className={inputClass} name="sortOrder" defaultValue="4" />
        </Field>
        <button className={btnPrimary} type="submit">
          Add plan
        </button>
      </form>
    </div>
  );
}
