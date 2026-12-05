import { prisma } from "@/lib/db";

export async function getSetting(key: string, fallback = "") {
  const row = await prisma.setting.findUnique({ where: { key } });
  return row?.value ?? fallback;
}

export async function trendEnabled() {
  return (await getSetting("trendEnabled", "true")) === "true";
}

export async function publicBrand() {
  const [companyName, supportEmail] = await Promise.all([
    getSetting("companyName", "Traceweek"),
    getSetting("supportEmail", "desk@traceweek.test"),
  ]);
  return { companyName, supportEmail };
}
