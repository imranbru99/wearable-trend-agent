import { notFound } from "next/navigation";
import { deleteUserAction, updateUserAction } from "@/server/admin-actions";
import { Field, Flash, PageIntro } from "@/components/ui";
import { btnDanger, btnPrimary, inputClass } from "@/components/styles";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function UserEditPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  const actor = await requirePermission("users.write");
  const { id } = await params;
  const query = await searchParams;
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!user) notFound();
  const locked = actor.role !== "ADMIN" && user.role.name === "ADMIN";
  const roles = actor.role === "ADMIN" ? ["ADMIN", "STAFF", "USER"] : ["STAFF", "USER"];
  return (
    <div>
      <PageIntro kicker={user.role.name} title={user.name} lede={user.email} />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      {locked ? (
        <p className="border-l-4 border-cyan bg-soft px-4 py-3">Staff cannot change an admin account.</p>
      ) : (
        <form action={updateUserAction} className="grid max-w-xl gap-4">
          <input type="hidden" name="id" value={user.id} />
          <Field label="Name">
            <input className={inputClass} name="name" defaultValue={user.name} required />
          </Field>
          <Field label="Email">
            <input className={inputClass} name="email" type="email" defaultValue={user.email} required />
          </Field>
          <Field label="Phone">
            <input className={inputClass} name="phone" defaultValue={user.phone} />
          </Field>
          <Field label="Address">
            <input className={inputClass} name="address" defaultValue={user.address} />
          </Field>
          <Field label="Wrist note">
            <input className={inputClass} name="wristNote" defaultValue={user.wristNote} />
          </Field>
          <Field label="Role">
            <select className={inputClass} name="roleName" defaultValue={user.role.name}>
              {roles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </Field>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="active" value="yes" defaultChecked={user.active} />
            Active
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="notifyOnTrend" value="yes" defaultChecked={user.notifyOnTrend} />
            Notify when a comparison is stored
          </label>
          <button className={btnPrimary} type="submit">
            Save account
          </button>
        </form>
      )}
      {actor.role === "ADMIN" && can(actor, "users.delete") && actor.id !== user.id ? (
        <form action={deleteUserAction} className="mt-8 grid max-w-xl gap-3 border border-line p-4">
          <input type="hidden" name="id" value={user.id} />
          <p className="text-sm">Deletion removes day rows, trends, and notices for this account.</p>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" name="confirm" value="yes" required />
            Delete this account
          </label>
          <button className={btnDanger} type="submit">
            Delete user
          </button>
        </form>
      ) : null}
    </div>
  );
}
