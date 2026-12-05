import { saveSettingsAction } from "@/server/admin-actions";
import { Field, Flash, PageIntro } from "@/components/ui";
import { btnPrimary, inputClass } from "@/components/styles";
import { getSetting } from "@/lib/settings";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function SettingsPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const [companyName, supportEmail, trendFlag] = await Promise.all([
    getSetting("companyName", "Traceweek"),
    getSetting("supportEmail", "desk@traceweek.test"),
    getSetting("trendEnabled", "true"),
  ]);
  return (
    <div>
      <PageIntro
        kicker="Settings"
        title="Name and the trend flag"
        lede="trendEnabled gates TREND_WEEK. Day rows can still be saved when it is off. Flat bands stay in code."
      />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <form action={saveSettingsAction} className="grid max-w-lg gap-4">
        <Field label="Public name">
          <input className={inputClass} name="companyName" defaultValue={companyName} required />
        </Field>
        <Field label="Desk email">
          <input className={inputClass} name="supportEmail" type="email" defaultValue={supportEmail} required />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="trendEnabled" value="true" defaultChecked={trendFlag === "true"} />
          trendEnabled — allow TREND_WEEK to queue and store comparisons
        </label>
        <button className={btnPrimary} type="submit">
          Save settings
        </button>
      </form>
    </div>
  );
}
