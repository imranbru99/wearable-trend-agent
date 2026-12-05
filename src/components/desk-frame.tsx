import Link from "next/link";
import { logoutAction } from "@/server/auth-actions";
import { RailNav } from "@/components/rail-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { isDeskRole } from "@/lib/permissions";
import type { SessionUser } from "@/lib/types";

const LINKS = [
  { href: "/desk", label: "Rail" },
  { href: "/desk/rows", label: "Rows" },
  { href: "/desk/rows/paste", label: "Paste" },
  { href: "/desk/trends", label: "Trends" },
  { href: "/desk/week", label: "Windows" },
  { href: "/desk/steps", label: "Steps" },
  { href: "/desk/pulse", label: "Pulse" },
  { href: "/desk/sleep", label: "Sleep" },
  { href: "/desk/export", label: "CSV" },
  { href: "/desk/jobs", label: "Jobs" },
  { href: "/desk/notifications", label: "Notices" },
  { href: "/desk/profile", label: "Profile" },
  { href: "/desk/account", label: "Account" },
];

export function DeskFrame({ user, children }: { user: SessionUser; children: React.ReactNode }) {
  return (
    <div className="lg:grid lg:grid-cols-[16rem_1fr]">
      <aside className="bg-graphite px-4 py-6 text-on-graphite lg:min-h-screen">
        <Link href="/" className="font-display text-2xl">
          Traceweek
        </Link>
        <p className="mt-1 text-xs uppercase tracking-[0.16em] text-cyan">Personal rail</p>
        <div className="mt-6">
          <RailNav items={LINKS} tone="graphite" label="Desk" />
        </div>
        {isDeskRole(user.role) ? (
          <p className="mt-6 text-sm">
            <Link className="text-cyan" href="/admin">
              Open the office
            </Link>
          </p>
        ) : null}
        <p className="mt-6 text-sm">{user.name}</p>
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
