import Link from "next/link";
import { Empty, PageIntro } from "@/components/ui";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";

export const dynamic = "force-dynamic";
export const metadata = { title: "Journal" };

export default async function JournalPage() {
  const posts = await prisma.blogPost.findMany({ where: { published: true }, orderBy: { publishedAt: "desc" } });
  return (
    <div>
      <PageIntro
        kicker="Journal"
        title="Notes on the two windows"
        lede="These notes explain the comparison. They are not care instructions."
      />
      {posts.length === 0 ? (
        <Empty>No published notes yet.</Empty>
      ) : (
        <ul className="grid gap-4">
          {posts.map((post) => (
            <li key={post.id} className="border border-line border-t-4 border-t-cyan bg-elev p-5">
              <p className="text-xs uppercase tracking-[0.14em] text-muted">{formatWhen(post.publishedAt)}</p>
              <h2 className="mt-2 font-display text-3xl">
                <Link href={`/journal/${post.slug}`}>{post.title}</Link>
              </h2>
              <p className="mt-2 leading-7 text-muted">{post.excerpt}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
