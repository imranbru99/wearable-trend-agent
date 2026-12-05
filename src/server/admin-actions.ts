"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { processDueJobs } from "@/lib/jobs";
import { PERMISSIONS, STAFF_EXCLUDED, type PermissionKey } from "@/lib/permissions";
import { can, requirePermission } from "@/server/session";
import {
  parseBounded,
  textValue,
  validateAddress,
  validateAppRole,
  validateEmail,
  validatePassword,
  validatePersonName,
  validatePhone,
} from "@/lib/validators";

async function activeAdminCount(exceptId?: string) {
  return prisma.user.count({
    where: {
      active: true,
      role: { name: "ADMIN" },
      ...(exceptId ? { id: { not: exceptId } } : {}),
    },
  });
}

export async function createUserAction(formData: FormData) {
  const actor = await requirePermission("users.write");
  const name = textValue(formData.get("name"));
  const email = textValue(formData.get("email")).toLowerCase();
  const password = String(formData.get("password") || "");
  const roleName = textValue(formData.get("roleName"));
  if (validatePersonName(name)) redirect("/admin/users/new?error=name");
  if (validateEmail(email)) redirect("/admin/users/new?error=email");
  if (validatePassword(password)) redirect("/admin/users/new?error=password");
  if (!validateAppRole(roleName)) redirect("/admin/users/new?error=user-role");
  if (actor.role !== "ADMIN" && roleName === "ADMIN") redirect("/admin/users/new?error=user-role");
  const role = await prisma.role.findUnique({ where: { name: roleName } });
  if (!role) redirect("/admin/users/new?error=user-role");
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) redirect("/admin/users/new?error=taken");
  const user = await prisma.user.create({
    data: { name, email, passwordHash: await bcrypt.hash(password, 10), roleId: role.id },
  });
  await writeAudit(actor.id, "user.create", "User", user.id, `${email} created as ${roleName}.`);
  redirect(`/admin/users/${user.id}?notice=user-created`);
}

export async function updateUserAction(formData: FormData) {
  const actor = await requirePermission("users.write");
  const id = textValue(formData.get("id"));
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!user) redirect("/admin/users?error=user-missing");
  if (actor.role !== "ADMIN" && user.role.name === "ADMIN") redirect(`/admin/users/${id}?error=user-admin`);

  const name = textValue(formData.get("name"));
  const email = textValue(formData.get("email")).toLowerCase();
  const phone = textValue(formData.get("phone"));
  const address = textValue(formData.get("address"));
  const wristNote = textValue(formData.get("wristNote"));
  const roleName = textValue(formData.get("roleName"));
  const active = formData.get("active") === "yes";
  const notifyOnTrend = formData.get("notifyOnTrend") === "yes";
  if (validatePersonName(name)) redirect(`/admin/users/${id}?error=name`);
  if (validateEmail(email)) redirect(`/admin/users/${id}?error=email`);
  if (validatePhone(phone)) redirect(`/admin/users/${id}?error=phone`);
  if (validateAddress(address)) redirect(`/admin/users/${id}?error=address`);
  if (wristNote.length > 120) redirect(`/admin/users/${id}?error=wrist`);
  if (!validateAppRole(roleName)) redirect(`/admin/users/${id}?error=user-role`);
  if (actor.role !== "ADMIN" && roleName === "ADMIN") redirect(`/admin/users/${id}?error=user-role`);
  if (actor.id === user.id && (roleName !== user.role.name || active !== user.active)) {
    redirect(`/admin/users/${id}?error=user-self`);
  }
  if (user.role.name === "ADMIN" && (roleName !== "ADMIN" || !active)) {
    const others = await activeAdminCount(user.id);
    if (others < 1) redirect(`/admin/users/${id}?error=user-last-admin`);
  }
  const role = await prisma.role.findUnique({ where: { name: roleName } });
  if (!role) redirect(`/admin/users/${id}?error=user-role`);
  const clash = await prisma.user.findFirst({ where: { email, id: { not: user.id } } });
  if (clash) redirect(`/admin/users/${id}?error=taken`);

  await prisma.user.update({
    where: { id: user.id },
    data: { name, email, phone, address, wristNote, active, notifyOnTrend, roleId: role.id },
  });
  await writeAudit(actor.id, "user.update", "User", user.id, `${email} updated.`);
  redirect(`/admin/users/${id}?notice=user-saved`);
}

export async function deleteUserAction(formData: FormData) {
  const actor = await requirePermission("users.delete");
  if (actor.role !== "ADMIN" || !can(actor, "users.delete")) redirect("/forbidden");
  const id = textValue(formData.get("id"));
  if (formData.get("confirm") !== "yes") redirect(`/admin/users/${id}?error=confirm`);
  const user = await prisma.user.findUnique({ where: { id }, include: { role: true } });
  if (!user) redirect("/admin/users?error=user-missing");
  if (user.id === actor.id) redirect(`/admin/users/${id}?error=user-self`);
  if (user.role.name === "ADMIN") {
    const others = await activeAdminCount(user.id);
    if (others < 1) redirect(`/admin/users/${id}?error=user-last-admin`);
  }
  await prisma.user.delete({ where: { id: user.id } });
  await writeAudit(actor.id, "user.delete", "User", user.id, `${user.email} deleted.`);
  redirect("/admin/users?notice=deleted");
}

export async function saveRoleAction(formData: FormData) {
  const actor = await requirePermission("roles.write");
  if (actor.role !== "ADMIN" || !can(actor, "roles.write")) redirect("/admin/roles?error=forbidden");
  const id = textValue(formData.get("id"));
  const role = await prisma.role.findUnique({ where: { id } });
  if (!role) redirect("/admin/roles?error=role-missing");

  const allowed = new Set(PERMISSIONS.map((item) => item.key));
  let keys = formData
    .getAll("permission")
    .filter((value): value is PermissionKey => typeof value === "string" && allowed.has(value as PermissionKey));
  if (role.name !== "ADMIN") {
    const blocked = new Set<string>(STAFF_EXCLUDED);
    keys = keys.filter((key) => !blocked.has(key));
  } else {
    for (const key of STAFF_EXCLUDED) {
      if (!keys.includes(key)) keys.push(key);
    }
  }
  await prisma.rolePermission.deleteMany({ where: { roleId: role.id } });
  const permissions = await prisma.permission.findMany({ where: { key: { in: keys } } });
  if (permissions.length > 0) {
    await prisma.rolePermission.createMany({
      data: permissions.map((permission) => ({ roleId: role.id, permissionId: permission.id })),
    });
  }
  await writeAudit(actor.id, "role.update", "Role", role.id, `${role.name} permissions saved.`);
  redirect(`/admin/roles/${role.id}?notice=role-saved`);
}

export async function saveSettingsAction(formData: FormData) {
  const actor = await requirePermission("settings.write");
  const companyName = textValue(formData.get("companyName"));
  const supportEmail = textValue(formData.get("supportEmail")).toLowerCase();
  const trendOn = formData.get("trendEnabled") === "true";
  if (!parseBounded(companyName, 2, 80)) redirect("/admin/settings?error=setting");
  if (validateEmail(supportEmail)) redirect("/admin/settings?error=email");
  const pairs = [
    ["companyName", companyName],
    ["supportEmail", supportEmail],
    ["trendEnabled", trendOn ? "true" : "false"],
  ] as const;
  for (const [key, value] of pairs) {
    await prisma.setting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  await writeAudit(actor.id, "settings.update", "Setting", null, `trendEnabled=${trendOn ? "true" : "false"}.`);
  redirect("/admin/settings?notice=settings-saved");
}

export async function processJobsAction(formData: FormData) {
  const actor = await requirePermission("jobs.process");
  const summary = await processDueJobs();
  await writeAudit(
    actor.id,
    "jobs.process",
    "Job",
    null,
    `Processed ${summary.processed}; completed ${summary.completed}; failed ${summary.failed}.`,
  );
  const back = textValue(formData.get("back")) || "/admin/jobs";
  redirect(
    `${back}?notice=jobs-ran&processed=${summary.processed}&completed=${summary.completed}&failed=${summary.failed}`,
  );
}
