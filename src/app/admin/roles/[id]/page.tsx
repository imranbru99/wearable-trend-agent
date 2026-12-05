import { notFound } from "next/navigation";
import { saveRoleAction } from "@/server/admin-actions";
import { Flash, PageIntro } from "@/components/ui";
import { btnPrimary } from "@/components/styles";
import { prisma } from "@/lib/db";
import { PERMISSIONS, STAFF_EXCLUDED } from "@/lib/permissions";
import { can } from "@/lib/permissions";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requireDesk } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function RoleDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<PageQuery>;
}) {
  const actor = await requireDesk();
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: { include: { permission: true } } },
  });
  if (!role) notFound();
  const held = new Set(role.permissions.map((row) => row.permission.key));
  const editable = actor.role === "ADMIN" && can(actor, "roles.write");
  return (
    <div>
      <PageIntro kicker="Role" title={role.name} lede={role.description} />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      {!editable ? (
        <p className="mb-4 border-l-4 border-cyan bg-soft px-4 py-3">Staff cannot edit roles. The list below is read only.</p>
      ) : null}
      <form action={saveRoleAction} className="grid max-w-3xl gap-3">
        <input type="hidden" name="id" value={role.id} />
        {PERMISSIONS.map((permission) => {
          const blocked = role.name !== "ADMIN" && (STAFF_EXCLUDED as readonly string[]).includes(permission.key);
          return (
            <label key={permission.key} className="grid grid-cols-[1.5rem_1fr] gap-3 border border-line bg-elev px-3 py-3 text-sm">
              <input
                type="checkbox"
                name="permission"
                value={permission.key}
                defaultChecked={held.has(permission.key) || (role.name === "ADMIN" && blocked)}
                disabled={!editable || blocked || (role.name === "ADMIN" && (STAFF_EXCLUDED as readonly string[]).includes(permission.key))}
              />
              <span>
                <span className="font-semibold">{permission.name}</span>
                <span className="mt-1 block text-muted">{permission.description}</span>
                {blocked ? <span className="mt-1 block text-cyan">Kept off this role.</span> : null}
              </span>
            </label>
          );
        })}
        {editable ? (
          <button className={btnPrimary} type="submit">
            Save permissions
          </button>
        ) : null}
      </form>
    </div>
  );
}
