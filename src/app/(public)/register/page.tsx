import { registerAction } from "@/server/auth-actions";
import { Field, Flash, PageIntro } from "@/components/ui";
import { btnPrimary, inputClass } from "@/components/styles";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";

export const dynamic = "force-dynamic";
export const metadata = { title: "Register" };

export default async function RegisterPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  return (
    <div>
      <PageIntro
        kicker="Register"
        title="Start an empty rail"
        lede="New accounts are users. They can paste their own rows. They do not receive office permissions."
      />
      <Flash error={firstQuery(query.error)} />
      <form action={registerAction} className="grid max-w-md gap-4">
        <Field label="Name">
          <input className={inputClass} name="name" required />
        </Field>
        <Field label="Email">
          <input className={inputClass} name="email" type="email" autoComplete="username" required />
        </Field>
        <Field label="Password" hint="8 to 72 characters.">
          <input className={inputClass} name="password" type="password" autoComplete="new-password" required />
        </Field>
        <Field label="Confirm password">
          <input className={inputClass} name="confirm" type="password" autoComplete="new-password" required />
        </Field>
        <button className={btnPrimary} type="submit">
          Create account
        </button>
      </form>
    </div>
  );
}
