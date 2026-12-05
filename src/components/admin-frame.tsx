import Link from "next/link";
import { logoutAction } from "@/server/auth-actions";
import { RailNav } from "@/components/rail-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import type { SessionUser } from "@/lib/types";

const LINKS = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/users", label: "Users" },
  { href: "/admin/roles", label: "Roles" },
  { href: "/admin/permissions", label: "Permissions" },
  { href: "/admin/rows", label: "Rows" },
  { href: "/admin/trends", label: "Trends" },
  { href: "/admin/jobs", label: "Jobs" },
  { href: "/admin/audit", label: "Audit" },
  { href: "/admin/settings", label: "Settings" },
  { href: "/admin/blog", label: "Journal" },
  { href: "/admin/contacts", label: "Messages" },
  { href: "/admin/notifications", label: "Notices" },
  { href: "/admin/media", label: "Media" },
  { href: "/admin/testimonials", label: "Quotes" },
  { href: "/admin/pricing", label: "Plans" },
  { href: "/admin/charts", label: "Charts" },
];

export function AdminFrame({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  return (
    <div className="lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="bg-graphite px-4 py-6 text-on-graphite lg:min-h-screen">
        <Link href="/" className="font-display text-2xl">
          Traceweek
        </Link>
        <p className="mt-1 text-xs uppercase tracking-[0.16em] text-cyan">Office</p>
        <div className="mt-6">
          <RailNav items={LINKS} tone="graphite" label="Office" />
        </div>
        <p className="mt-6 text-sm">
          <Link className="text-cyan" href="/desk">
            Personal rail
          </Link>
        </p>
        <p className="mt-4 text-sm">{user.name}</p>
        <p className="text-xs text-on-graphite/70">{user.role}</p>
        <form action={logoutAction} className="mt-4">
          <button className="text-sm text-cyan" type="submit">
            Sign out
          </button>
        </form>
        <div className="mt-4">
          <ThemeToggle tone="graphite" />
        </div>
      </aside>
      <div className="px-6 py-8">{children}</div>
    </div>
  );
}
