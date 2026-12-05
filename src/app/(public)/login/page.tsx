import { loginAction } from "@/server/auth-actions";
import { Field, Flash, PageIntro } from "@/components/ui";
import { btnPrimary, inputClass } from "@/components/styles";
import type { PageQuery } from "@/lib/types";
import { firstQuery, safeNext } from "@/lib/validators";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  const next = safeNext(firstQuery(query.next) || "/desk");
  return (
    <div>
      <PageIntro kicker="Sign in" title="Return to your rail" lede="Demo passwords are listed in the README for this install." />
      <Flash error={firstQuery(query.error)} />
      <form action={loginAction} className="grid max-w-md gap-4">
        <input type="hidden" name="next" value={next} />
        <Field label="Email">
          <input className={inputClass} name="email" type="email" autoComplete="username" required />
        </Field>
        <Field label="Password">
          <input className={inputClass} name="password" type="password" autoComplete="current-password" required />
        </Field>
        <button className={btnPrimary} type="submit">
          Sign in
        </button>
      </form>
    </div>
  );
}
