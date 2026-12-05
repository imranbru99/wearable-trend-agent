import { contactAction } from "@/server/auth-actions";
import { Field, Flash, PageIntro } from "@/components/ui";
import { btnPrimary, inputClass } from "@/components/styles";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";

export const dynamic = "force-dynamic";
export const metadata = { title: "Contact" };

export default async function ContactPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const query = await searchParams;
  return (
    <div>
      <PageIntro
        kicker="Contact"
        title="Write the desk"
        lede="The message stays in this install. Traceweek does not send email from the form. For a person, use me@imrandev.bd."
      />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      <form action={contactAction} className="grid max-w-xl gap-4">
        <Field label="Name">
          <input className={inputClass} name="name" required />
        </Field>
        <Field label="Email">
          <input className={inputClass} name="email" type="email" required />
        </Field>
        <Field label="Subject">
          <input className={inputClass} name="subject" required />
        </Field>
        <Field label="Message">
          <textarea className={`${inputClass} min-h-40`} name="message" required />
        </Field>
        <button className={btnPrimary} type="submit">
          Send to the desk
        </button>
      </form>
      <p className="mt-8 text-sm text-muted">
        Imran Ahmed · <a href="mailto:me@imrandev.bd">me@imrandev.bd</a> ·{" "}
        <a href="https://github.com/imranbru99">github.com/imranbru99</a>
      </p>
    </div>
  );
}
