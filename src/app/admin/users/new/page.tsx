import { createUserAction } from "@/server/admin-actions";
import { Field, Flash, PageIntro } from "@/components/ui";
import { btnPrimary, inputClass } from "@/components/styles";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function NewUserPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const actor = await requirePermission("users.write");
  const query = await searchParams;
  const roles = actor.role === "ADMIN" ? ["ADMIN", "STAFF", "USER"] : ["STAFF", "USER"];
  return (
    <div>
      <PageIntro kicker="Users" title="New account" lede="Staff cannot assign the admin role." />
      <Flash error={firstQuery(query.error)} />
      <form action={createUserAction} className="grid max-w-lg gap-4">
        <Field label="Name">
          <input className={inputClass} name="name" required />
        </Field>
        <Field label="Email">
          <input className={inputClass} name="email" type="email" required />
        </Field>
        <Field label="Temporary password" hint="8 to 72 characters. Share it outside this form.">
          <input className={inputClass} name="password" type="password" required />
        </Field>
        <Field label="Role">
          <select className={inputClass} name="roleName" defaultValue="USER">
            {roles.map((role) => (
              <option key={role} value={role}>
                {role}
              </option>
            ))}
          </select>
        </Field>
        <button className={btnPrimary} type="submit">
          Create account
        </button>
      </form>
    </div>
  );
}
