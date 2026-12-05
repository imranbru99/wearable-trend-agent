import Link from "next/link";
import { Empty, Flash, Ledger, PageIntro } from "@/components/ui";
import { btnPrimary } from "@/components/styles";
import { prisma } from "@/lib/db";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function UsersPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const actor = await requirePermission("users.read");
  const query = await searchParams;
  const users = await prisma.user.findMany({ include: { role: true }, orderBy: { email: "asc" } });
  return (
    <div>
      <PageIntro kicker="Users" title="Accounts" lede="Staff can edit non-admin accounts. Only an admin can delete one." />
      <Flash error={firstQuery(query.error)} notice={firstQuery(query.notice)} />
      {actor.permissions.includes("users.write") ? (
        <p className="mb-4">
          <Link className={btnPrimary} href="/admin/users/new">
            New account
          </Link>
        </p>
      ) : null}
      {users.length === 0 ? (
        <Empty>No accounts.</Empty>
      ) : (
        <Ledger columns={["Name", "Email", "Role", "Active", ""]}>
          {users.map((user) => (
            <tr key={user.id}>
              <td>{user.name}</td>
              <td>{user.email}</td>
              <td>{user.role.name}</td>
              <td>{user.active ? "Yes" : "No"}</td>
              <td>
                <Link className="text-cyan" href={`/admin/users/${user.id}`}>
                  Open
                </Link>
              </td>
            </tr>
          ))}
        </Ledger>
      )}
    </div>
  );
}
