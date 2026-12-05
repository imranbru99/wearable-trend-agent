import { Empty, Ledger, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhenTime } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function AdminNoticesPage() {
  await requirePermission("notifications.read");
  const notes = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 80,
    include: { user: true },
  });
  return (
    <div>
      <PageIntro kicker="Notices" title="Notices across accounts" />
      {notes.length === 0 ? (
        <Empty>No notices.</Empty>
      ) : (
        <Ledger columns={["When", "Account", "Title", "Read", "Body"]}>
          {notes.map((note) => (
            <tr key={note.id}>
              <td>{formatWhenTime(note.createdAt)}</td>
              <td>{note.user.email}</td>
              <td>{note.title}</td>
              <td>{note.read ? "Yes" : "No"}</td>
              <td>{note.body}</td>
            </tr>
          ))}
        </Ledger>
      )}
    </div>
  );
}
