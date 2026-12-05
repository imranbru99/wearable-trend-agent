import { updateProfileAction } from "@/server/account-actions";
import { Field, Flash, PageIntro } from "@/components/ui";
import { btnPrimary, inputClass } from "@/components/styles";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function ProfilePage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const user = await requireUser();
  const query = await searchParams;
  return (
    <div>
      <PageIntro kicker="Profile" title={user.name} lede="The wrist note is a label you write. Traceweek does not read a device." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <form action={updateProfileAction} className="grid max-w-xl gap-4">
        <Field label="Name">
          <input className={inputClass} name="name" defaultValue={user.name} required />
        </Field>
        <Field label="Phone">
          <input className={inputClass} name="phone" defaultValue={user.phone} />
        </Field>
        <Field label="Address">
          <input className={inputClass} name="address" defaultValue={user.address} />
        </Field>
        <Field label="Wrist note" hint="Optional label, 120 characters. Example: a band you export by hand.">
          <input className={inputClass} name="wristNote" defaultValue={user.wristNote} maxLength={120} />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="notifyOnTrend" value="yes" defaultChecked={user.notifyOnTrend} />
          Leave a notice when TREND_WEEK stores a comparison
        </label>
        <button className={btnPrimary} type="submit">
          Save profile
        </button>
      </form>
    </div>
  );
}
