import Link from "next/link";
import { Empty, Ledger, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhenTime } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function ContactsPage() {
  await requirePermission("messages.read");
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <div>
      <PageIntro kicker="Messages" title="Contact form" lede="Nothing here is emailed. Open a row to read it." />
      {messages.length === 0 ? (
        <Empty>No messages.</Empty>
      ) : (
        <Ledger columns={["When", "From", "Subject", ""]}>
          {messages.map((message) => (
            <tr key={message.id}>
              <td>{formatWhenTime(message.createdAt)}</td>
              <td>
                {message.name}
                <span className="block text-muted">{message.email}</span>
              </td>
              <td>{message.subject}</td>
              <td>
                <Link className="text-cyan" href={`/admin/contacts/${message.id}`}>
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
