import Link from "next/link";
import { Empty, Flash, Ledger, PageIntro } from "@/components/ui";
import { btnPrimary } from "@/components/styles";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import type { PageQuery } from "@/lib/types";
import { firstQuery } from "@/lib/validators";
import { requirePermission } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function BlogAdminPage({ searchParams }: { searchParams: Promise<PageQuery> }) {
  await requirePermission("blog.write");
  const query = await searchParams;
  const posts = await prisma.blogPost.findMany({ orderBy: { updatedAt: "desc" } });
  return (
    <div>
      <PageIntro kicker="Journal" title="Notes" />
      <Flash notice={firstQuery(query.notice)} error={firstQuery(query.error)} />
      <p className="mb-4">
        <Link className={btnPrimary} href="/admin/blog/new">
          New note
        </Link>
      </p>
      {posts.length === 0 ? (
        <Empty>No notes.</Empty>
      ) : (
        <Ledger columns={["Title", "Slug", "Published", "Updated", ""]}>
          {posts.map((post) => (
            <tr key={post.id}>
              <td>{post.title}</td>
              <td>{post.slug}</td>
              <td>{post.published ? "Yes" : "No"}</td>
              <td>{formatWhen(post.updatedAt)}</td>
              <td>
                <Link className="text-cyan" href={`/admin/blog/${post.id}`}>
                  Edit
                </Link>
              </td>
            </tr>
          ))}
        </Ledger>
      )}
    </div>
  );
}
