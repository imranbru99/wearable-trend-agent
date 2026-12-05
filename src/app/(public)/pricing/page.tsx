import { PageIntro } from "@/components/ui";
import { panelClass } from "@/components/styles";
import { prisma } from "@/lib/db";
import { featureLines } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pricing" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div>
      <PageIntro
        kicker="Pricing"
        title="Plans describe the desk, and this install does not charge a card"
        lede="The figures are labels in the office register. Signing in does not start a subscription."
      />
      <div className="grid gap-4 lg:grid-cols-3">
        {plans.map((plan) => (
          <article key={plan.id} className={`${panelClass} ${plan.highlighted ? "border-cyan" : ""}`}>
            <h2 className="font-display text-3xl">{plan.name}</h2>
            <p className="mt-2 font-display text-4xl text-cyan">
              {plan.price}
              <span className="ml-1 text-base text-muted">/ {plan.period}</span>
            </p>
            <p className="mt-3 leading-7">{plan.description}</p>
            <ul className="mt-4 grid gap-2 text-sm">
              {featureLines(plan.features).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}
