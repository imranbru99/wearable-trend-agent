import Link from "next/link";
import { PageIntro } from "@/components/ui";
import { btnPrimary } from "@/components/styles";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { requireUser } from "@/server/session";

export const dynamic = "force-dynamic";

export default async function ExportPage() {
  const user = await requireUser();
  const others = can(user, "rows.read.all")
    ? await prisma.user.findMany({ where: { active: true }, orderBy: { email: "asc" }, select: { id: true, email: true, name: true } })
    : [];
  return (
    <div>
      <PageIntro
        kicker="CSV"
        title="Download the day rows"
        lede="The file columns are day, steps, restingHr, sleepMinutes, note, and email. Directions are not included."
      />
      <a className={btnPrimary} href="/api/rows/export">
        Download my rows
      </a>
      {others.length > 0 ? (
        <ul className="mt-8 grid gap-2 text-sm">
          {others.map((person) => (
            <li key={person.id}>
              <Link className="text-cyan" href={`/api/rows/export?userId=${person.id}`}>
                {person.name} · {person.email}
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
