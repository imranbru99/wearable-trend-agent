import { getSessionUser } from "@/server/session";
import { prisma } from "@/lib/db";
import { toCsv } from "@/lib/csv";
import { formatDay } from "@/lib/dates";
import { can } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const user = await getSessionUser();
  if (!user) return new Response("Sign in required.", { status: 401 });
  const requested = new URL(request.url).searchParams.get("userId");
  let userId = user.id;
  if (requested && requested !== user.id) {
    if (!can(user, "rows.read.all")) return new Response("Forbidden.", { status: 403 });
    userId = requested;
  } else if (!can(user, "export.rows") && !can(user, "rows.read.all")) {
    return new Response("Forbidden.", { status: 403 });
  }

  const rows = await prisma.dayRow.findMany({
    where: { userId },
    orderBy: { day: "asc" },
    include: { user: { select: { email: true } } },
  });
  const csv = toCsv(
    ["day", "steps", "restingHr", "sleepMinutes", "note", "email"],
    rows.map((row) => [formatDay(row.day), row.steps, row.restingHr, row.sleepMinutes, row.note, row.user.email]),
  );
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="traceweek-rows.csv"',
      "Cache-Control": "no-store",
    },
  });
}
