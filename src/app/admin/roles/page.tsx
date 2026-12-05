import Link from "next/link";
import { Ledger, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function RolesPage() {
  await requireDesk();
  const roles = await prisma.role.findMany({ include: { permissions: true, users: true }, orderBy: { name: "asc" } });
  return (
    <div>
      <PageIntro
        kicker="Roles"
        title="Who can change the office"
        lede="Staff can read this list. Only an admin can change which permissions a role holds. Staff never receive users.delete or roles.write."
      />
      <Ledger columns={["Role", "People", "Permissions", ""]}>
        {roles.map((role) => (
          <tr key={role.id}>
            <td>
              <p className="font-semibold">{role.name}</p>
              <p className="text-muted">{role.description}</p>
            </td>
            <td>{role.users.length}</td>
            <td>{role.permissions.length}</td>
            <td>
              <Link className="text-cyan" href={`/admin/roles/${role.id}`}>
                Open
              </Link>
            </td>
          </tr>
        ))}
      </Ledger>
    </div>
  );
}
