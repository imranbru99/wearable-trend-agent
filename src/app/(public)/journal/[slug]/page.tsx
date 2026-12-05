import { notFound } from "next/navigation";
import { PageIntro, Paragraphs } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function JournalEntryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({ where: { slug, published: true } });
  if (!post) notFound();
  return (
    <article>
      <PageIntro kicker={formatWhen(post.publishedAt)} title={post.title} lede={post.excerpt} />
      <p className="mb-6 text-sm text-muted">{post.authorName}</p>
      <Paragraphs text={post.content} />
    </article>
  );
}
