import { updatePasswordAction } from "@/server/account-actions";
import { Field, Flash, PageIntro } from "@/components/ui";
import { btnPrimary, inputClass } from "@/components/styles";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AccountPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const user = await requireUser();
  const query = await searchParams;
  return (
    <div>
      <PageIntro kicker="Account" title="Password" lede={`${user.email} · ${user.role}`} />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <form action={updatePasswordAction} className="grid max-w-md gap-4">
        <Field label="Current password">
          <input className={inputClass} name="current" type="password" autoComplete="current-password" required />
        </Field>
        <Field label="New password">
          <input className={inputClass} name="password" type="password" autoComplete="new-password" required />
        </Field>
        <Field label="Confirm new password">
          <input className={inputClass} name="confirm" type="password" autoComplete="new-password" required />
        </Field>
        <button className={btnPrimary} type="submit">
          Change password
        </button>
      </form>
    </div>
  );
}
