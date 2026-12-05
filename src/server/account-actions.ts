"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";
import { textValue, validateAddress, validatePassword, validatePersonName, validatePhone } from "@/lib/validators";

export async function updateProfileAction(formData: FormData) {
  const user = await requireUser();
  const name = textValue(formData.get("name"));
  const phone = textValue(formData.get("phone"));
  const address = textValue(formData.get("address"));
  const wristNote = textValue(formData.get("wristNote"));
  const notifyOnTrend = formData.get("notifyOnTrend") === "yes";
  if (validatePersonName(name)) redirect("/desk/profile?error=name");
  if (validatePhone(phone)) redirect("/desk/profile?error=phone");
  if (validateAddress(address)) redirect("/desk/profile?error=address");
  if (wristNote.length > 120) redirect("/desk/profile?error=wrist");

  await prisma.user.update({
    where: { id: user.id },
    data: { name, phone, address, wristNote, notifyOnTrend },
  });
  await writeAudit(user.id, "profile.update", "User", user.id, "Profile updated.");
  redirect("/desk/profile?notice=profile-saved");
}

export async function updatePasswordAction(formData: FormData) {
  const user = await requireUser();
  const current = String(formData.get("current") || "");
  const password = String(formData.get("password") || "");
  const confirm = String(formData.get("confirm") || "");
  const row = await prisma.user.findUnique({ where: { id: user.id } });
  if (!row || !(await bcrypt.compare(current, row.passwordHash))) redirect("/desk/account?error=password-current");
  if (validatePassword(password)) redirect("/desk/account?error=password");
  if (password !== confirm) redirect("/desk/account?error=password-match");
  await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(password, 10) } });
  await writeAudit(user.id, "profile.password", "User", user.id, "Password changed.");
  redirect("/desk/account?notice=password-changed");
}

export async function markNotificationsReadAction() {
  const user = await requireUser();
  await prisma.notification.updateMany({ where: { userId: user.id, read: false }, data: { read: true } });
  await writeAudit(user.id, "notification.read", "Notification", null, "Notices marked read.");
  redirect("/desk/notifications?notice=notifications-read");
}
