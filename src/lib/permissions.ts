export const PERMISSIONS = [
  { key: "rows.read.own", name: "Read own rows", description: "View the signed-in person's day rows and stored trends." },
  { key: "rows.write.own", name: "Write own rows", description: "Paste and edit the signed-in person's day rows." },
  { key: "rows.read.all", name: "Read every row", description: "View day rows and trends for every account." },
  { key: "rows.write.all", name: "Edit every row", description: "Paste and edit day rows for any account." },
  { key: "users.read", name: "Read users", description: "View the user directory." },
  { key: "users.write", name: "Edit users", description: "Create and update accounts. Does not include deletion." },
  { key: "users.delete", name: "Delete users", description: "Remove accounts. Admins only. Staff cannot hold this permission." },
  { key: "roles.write", name: "Edit roles", description: "Change role permissions. Admins only. Staff cannot hold this permission." },
  { key: "jobs.read", name: "Read jobs", description: "View the TREND_WEEK queue." },
  { key: "jobs.process", name: "Process jobs", description: "Run due TREND_WEEK jobs." },
  { key: "settings.write", name: "Edit settings", description: "Change the public name and the trendEnabled flag." },
  { key: "blog.write", name: "Edit journal", description: "Publish notes about the week comparison." },
  { key: "content.write", name: "Edit site content", description: "Edit plans, quotes, and the media register." },
  { key: "notifications.read", name: "Read all notices", description: "View notices across accounts." },
  { key: "audit.read", name: "Read audit log", description: "View the audit trail." },
  { key: "export.rows", name: "Export rows", description: "Download day rows as CSV." },
  { key: "messages.read", name: "Read messages", description: "View messages sent from the contact form." },
] as const;

export type PermissionKey = (typeof PERMISSIONS)[number]["key"];

export const STAFF_EXCLUDED: PermissionKey[] = ["users.delete", "roles.write"];

export const USER_PERMISSIONS: PermissionKey[] = ["rows.read.own", "rows.write.own", "export.rows"];

export function can(user: { permissions: string[] }, permission: string) {
  return user.permissions.includes(permission);
}

export function isDeskRole(role: string) {
  return role === "ADMIN" || role === "STAFF";
}
