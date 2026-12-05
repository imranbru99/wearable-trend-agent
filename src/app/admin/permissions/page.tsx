import { Ledger, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function PermissionsPage() {
  await requireDesk();
  const permissions = await prisma.permission.findMany({
    orderBy: { key: "asc" },
    include: { roles: { include: { role: true } } },
  });
  return (
    <div>
      <PageIntro kicker="Permissions" title="Keys on this install" lede="Admin holds every key. Staff holds every key except users.delete and roles.write." />
      <Ledger columns={["Key", "Name", "Roles"]}>
        {permissions.map((permission) => (
          <tr key={permission.id}>
            <td className="font-mono text-xs">{permission.key}</td>
            <td>
              <p>{permission.name}</p>
              <p className="text-muted">{permission.description}</p>
            </td>
            <td>{permission.roles.map((row) => row.role.name).join(", ") || "—"}</td>
          </tr>
        ))}
      </Ledger>
    </div>
  );
}
