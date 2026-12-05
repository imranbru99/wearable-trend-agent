import { Empty, Ledger, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhenTime } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AuditPage() {
  await requirePermission("audit.read");
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 80,
    include: { actor: true },
  });
  return (
    <div>
      <PageIntro kicker="Audit" title="What changed" />
      {logs.length === 0 ? (
        <Empty>No audit rows.</Empty>
      ) : (
        <Ledger columns={["When", "Actor", "Action", "Entity", "Detail"]}>
          {logs.map((log) => (
            <tr key={log.id}>
              <td>{formatWhenTime(log.createdAt)}</td>
              <td>{log.actor?.email || "—"}</td>
              <td>{log.action}</td>
              <td>{log.entity}</td>
              <td>{log.detail}</td>
            </tr>
          ))}
        </Ledger>
      )}
    </div>
  );
}
