import { notFound } from "next/navigation";
import { PageIntro, Paragraphs } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhenTime } from "@/lib/format";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function ContactDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("messages.read");
  const { id } = await params;
  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message) notFound();
  return (
    <div>
      <PageIntro kicker={formatWhenTime(message.createdAt)} title={message.subject} lede={`${message.name} · ${message.email}`} />
      <Paragraphs text={message.message} />
    </div>
  );
}
