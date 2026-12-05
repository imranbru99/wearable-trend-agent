"use server";

import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { utcDay } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { enqueueTrendWeek, TrendError } from "@/lib/jobs";
import { can } from "@/lib/permissions";
import { parsePaste } from "@/lib/parse-rows";
import { requireUser } from "@/server/session";
import { isUniqueError, textValue, wholeInRange } from "@/lib/validators";

async function ownerForWrite(actorId: string, actorPerms: string[], requested: string) {
  if (!requested || requested === actorId) {
    if (!can({ permissions: actorPerms }, "rows.write.own") && !can({ permissions: actorPerms }, "rows.write.all")) {
      redirect("/forbidden");
    }
    return actorId;
  }
  if (!can({ permissions: actorPerms }, "rows.write.all")) redirect("/forbidden");
  const owner = await prisma.user.findUnique({ where: { id: requested } });
  if (!owner || !owner.active) redirect("/admin/rows?error=owner");
  return owner.id;
}

async function queueAfterSave(userId: string, actorId: string, success: string, frozen: string, path: string) {
  let notice = success;
  try {
    await enqueueTrendWeek({ userId, createdById: actorId });
  } catch (error) {
    if (error instanceof TrendError && error.code === "trend-off") notice = frozen;
    else throw error;
  }
  const join = path.includes("?") ? "&" : "?";
  redirect(`${path}${join}notice=${notice}`);
}

function readNumbers(formData: FormData, failPath: string) {
  const day = utcDay(textValue(formData.get("day")));
  const steps = wholeInRange(textValue(formData.get("steps")), 0, 100000);
  const restingHr = wholeInRange(textValue(formData.get("restingHr")), 30, 220);
  const sleepMinutes = wholeInRange(textValue(formData.get("sleepMinutes")), 0, 1440);
  const note = textValue(formData.get("note"));
  if (!day) redirect(`${failPath}?error=day`);
  if (steps == null) redirect(`${failPath}?error=steps`);
  if (restingHr == null) redirect(`${failPath}?error=hr`);
  if (sleepMinutes == null) redirect(`${failPath}?error=sleep`);
  if (note.length > 180) redirect(`${failPath}?error=note`);
  return { day, steps, restingHr, sleepMinutes, note };
}

export async function createRowAction(formData: FormData) {
  const actor = await requireUser();
  const fail = textValue(formData.get("fail")) || "/desk/rows/new";
  const ownerId = await ownerForWrite(actor.id, actor.permissions, textValue(formData.get("userId")));
  const values = readNumbers(formData, fail);
  try {
    const row = await prisma.dayRow.create({
      data: { userId: ownerId, source: "form", ...values },
    });
    await writeAudit(actor.id, "row.create", "DayRow", row.id, `${values.day.toISOString().slice(0, 10)} stored.`);
  } catch (error) {
    if (isUniqueError(error)) redirect(`${fail}?error=day-taken`);
    throw error;
  }
  const back = ownerId === actor.id ? "/desk/rows" : "/admin/rows";
  await queueAfterSave(ownerId, actor.id, "saved", "saved-frozen", back);
}

export async function updateRowAction(formData: FormData) {
  const actor = await requireUser();
  const id = textValue(formData.get("id"));
  const row = await prisma.dayRow.findUnique({ where: { id } });
  if (!row) redirect("/desk/rows?error=missing");
  const own = row.userId === actor.id;
  if (own && !can(actor, "rows.write.own") && !can(actor, "rows.write.all")) redirect("/forbidden");
  if (!own && !can(actor, "rows.write.all")) redirect("/forbidden");
  const fail = own ? `/desk/rows/${id}/edit` : `/admin/rows/${id}`;
  const values = readNumbers(formData, fail);
  try {
    await prisma.dayRow.update({ where: { id }, data: values });
  } catch (error) {
    if (isUniqueError(error)) redirect(`${fail}?error=day-taken`);
    throw error;
  }
  await writeAudit(actor.id, "row.update", "DayRow", id, "Day row updated.");
  const back = own ? `/desk/rows/${id}` : `/admin/rows/${id}`;
  await queueAfterSave(row.userId, actor.id, "saved", "saved-frozen", back);
}

export async function deleteRowAction(formData: FormData) {
  const actor = await requireUser();
  const id = textValue(formData.get("id"));
  const row = await prisma.dayRow.findUnique({ where: { id } });
  if (!row) redirect("/desk/rows?error=missing");
  const own = row.userId === actor.id;
  const stay = textValue(formData.get("back")) || (own ? `/desk/rows/${id}` : `/admin/rows/${id}`);
  if (formData.get("confirm") !== "yes") redirect(`${stay}?error=confirm`);
  if (own && !can(actor, "rows.write.own") && !can(actor, "rows.write.all")) redirect("/forbidden");
  if (!own && !can(actor, "rows.write.all")) redirect("/forbidden");
  await prisma.dayRow.delete({ where: { id } });
  await writeAudit(actor.id, "row.delete", "DayRow", id, "Day row deleted.");
  const back = own ? "/desk/rows" : "/admin/rows";
  await queueAfterSave(row.userId, actor.id, "deleted", "saved-frozen", back);
}

export async function pasteRowsAction(formData: FormData) {
  const actor = await requireUser();
  const failBase = textValue(formData.get("fail")) || "/desk/rows/paste";
  const ownerId = await ownerForWrite(actor.id, actor.permissions, textValue(formData.get("userId")));
  const parsed = parsePaste(String(formData.get("paste") || ""));
  if (!parsed.ok) {
    const line = parsed.line ? `&line=${parsed.line}` : "";
    redirect(`${failBase}?error=${parsed.error}${line}`);
  }

  let created = 0;
  let updated = 0;
  for (const row of parsed.rows) {
    const day = utcDay(row.day);
    if (!day) redirect(`${failBase}?error=paste-day&line=${row.line}`);
    const existing = await prisma.dayRow.findUnique({ where: { userId_day: { userId: ownerId, day } } });
    await prisma.dayRow.upsert({
      where: { userId_day: { userId: ownerId, day } },
      update: { steps: row.steps, restingHr: row.restingHr, sleepMinutes: row.sleepMinutes, note: row.note, source: "paste" },
      create: {
        userId: ownerId,
        day,
        steps: row.steps,
        restingHr: row.restingHr,
        sleepMinutes: row.sleepMinutes,
        note: row.note,
        source: "paste",
      },
    });
    if (existing) updated += 1;
    else created += 1;
  }
  await writeAudit(actor.id, "row.paste", "DayRow", ownerId, `Paste saved ${created} new and ${updated} updated rows.`);
  const back = ownerId === actor.id ? "/desk/rows" : "/admin/rows";
  await queueAfterSave(ownerId, actor.id, "pasted", "pasted-frozen", back);
}

export async function queueTrendAction(formData: FormData) {
  const actor = await requireUser();
  const requested = textValue(formData.get("userId")) || actor.id;
  if (requested !== actor.id && !can(actor, "jobs.process")) redirect("/forbidden");
  if (requested === actor.id && !can(actor, "rows.write.own") && !can(actor, "jobs.process")) redirect("/forbidden");
  const back = textValue(formData.get("back")) || "/desk/trends";
  try {
    await enqueueTrendWeek({ userId: requested, createdById: actor.id });
    await writeAudit(actor.id, "trend.queue", "Job", requested, "TREND_WEEK queued.");
    redirect(`${back}?notice=queued`);
  } catch (error) {
    if (error instanceof TrendError && error.code === "trend-off") redirect(`${back}?error=trend-off`);
    if (error instanceof TrendError) redirect(`${back}?error=${error.code}`);
    throw error;
  }
}
