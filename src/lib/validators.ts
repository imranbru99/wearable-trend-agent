import { APP_ROLES } from "@/lib/constants";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MEDIA_PATH = /^\/media\/[A-Za-z0-9._-]+$/;

export function textValue(value: FormDataEntryValue | null) {
  return typeof value === "string" ? value.trim() : "";
}

export function firstQuery(value: string | string[] | undefined) {
  if (Array.isArray(value)) return value[0];
  return value;
}

export function isOneOf<T extends string>(value: string, options: readonly T[]): value is T {
  return (options as readonly string[]).includes(value);
}

export function safeNext(value: string) {
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("\n") || value.includes("\r")) {
    return "/desk";
  }
  if (value === "/login" || value === "/register") return "/desk";
  return value.slice(0, 200);
}

export function landingPath(role: string, nextPath: string) {
  const fallback = role === "ADMIN" || role === "STAFF" ? "/admin" : "/desk";
  if (!nextPath || nextPath === "/desk" || nextPath === "/admin") return fallback;
  if (nextPath.startsWith("/") && !nextPath.startsWith("//") && !nextPath.includes("\\")) return nextPath.slice(0, 200);
  return fallback;
}

export function validateEmail(email: string) {
  if (!EMAIL.test(email) || email.length > 120) return "email" as const;
  return null;
}

export function validatePassword(password: string) {
  if (password.length < 8 || password.length > 72) return "password" as const;
  return null;
}

export function validatePersonName(name: string) {
  if (name.length < 2 || name.length > 80) return "name" as const;
  return null;
}

export function validatePhone(phone: string) {
  if (!phone) return null;
  if (phone.length < 7 || phone.length > 30 || !/^[0-9+().\-\s]+$/.test(phone)) return "phone" as const;
  return null;
}

export function validateAddress(address: string) {
  if (address.length > 160) return "address" as const;
  return null;
}

export function parseBounded(raw: string, min: number, max: number) {
  if (raw.length < min || raw.length > max) return null;
  return raw;
}

export function validateSlug(slug: string) {
  if (!SLUG.test(slug) || slug.length > 80) return "slug" as const;
  return null;
}

export function validateMediaPath(value: string) {
  return MEDIA_PATH.test(value);
}

export function validateAppRole(value: string) {
  return isOneOf(value, APP_ROLES);
}

export function parseSort(raw: string) {
  if (!/^\d{1,3}$/.test(raw)) return null;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 0 || value > 999) return null;
  return value;
}

export function wholeInRange(raw: string, min: number, max: number) {
  if (!/^\d+$/.test(raw)) return null;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < min || value > max) return null;
  return value;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function isUniqueError(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && (error as { code: string }).code === "P2002";
}
