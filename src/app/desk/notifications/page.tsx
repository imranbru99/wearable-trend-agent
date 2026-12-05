import { markNotificationsReadAction } from "@/server/account-actions";
import { Empty, Flash, PageIntro } from "@/components/ui";
import { btnPrimary } from "@/components/styles";
import { prisma } from "@/lib/db";
import { formatWhenTime } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function NoticesPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  const user = await requireUser();
  const query = await searchParams;
  const notes = await prisma.notification.findMany({ where: { userId: user.id }, orderBy: { createdAt: "desc" }, take: 50 });
  return (
    <div>
      <PageIntro kicker="Notices" title="What the rail recorded" />
      <Flash notice={firstQuery(query.notice)} />
      <form action={markNotificationsReadAction} className="mb-6">
        <button className={btnPrimary} type="submit">
          Mark all read
        </button>
      </form>
      {notes.length === 0 ? (
        <Empty>No notices yet.</Empty>
      ) : (
        <ul className="grid gap-3">
          {notes.map((note) => (
            <li key={note.id} className="border border-line bg-elev px-4 py-3">
              <p className="text-xs uppercase tracking-[0.12em] text-muted">
                {formatWhenTime(note.createdAt)} {note.read ? "· read" : "· unread"}
              </p>
              <h2 className="mt-1 font-display text-2xl">{note.title}</h2>
              <p className="mt-2 leading-7">{note.body}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
