import Link from "next/link";
import { RailNav } from "@/components/rail-nav";
import { ThemeToggle } from "@/components/theme-toggle";
import { btnOnGraphite } from "@/components/styles";
import { WeekMark } from "@/components/ui";
import { isDeskRole } from "@/lib/permissions";
import { getSessionUser } from "@/server/session";

const LINKS = [
  { href: "/", label: "Rail" },
  { href: "/method", label: "Method" },
  { href: "/bands", label: "Bands" },
  { href: "/paste", label: "Paste" },
  { href: "/features", label: "Features" },
  { href: "/pricing", label: "Pricing" },
  { href: "/journal", label: "Journal" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export async function SiteHeader() {
  const user = await getSessionUser();
  const deskHref = user && isDeskRole(user.role) ? "/admin" : "/desk";
  return (
    <header className="border-b-4 border-cyan bg-graphite text-on-graphite">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <Link href="/" className="flex items-center gap-3">
          <WeekMark />
          <span>
            <span className="block font-display text-2xl leading-none">Traceweek</span>
            <span className="text-[0.68rem] uppercase tracking-[0.22em] text-cyan">Two windows, three averages</span>
          </span>
        </Link>
        <RailNav items={LINKS} label="Public" />
        <div className="flex flex-wrap items-center gap-2">
          <ThemeToggle tone="graphite" />
          {user ? (
            <Link className={btnOnGraphite} href={deskHref}>
              {isDeskRole(user.role) ? "Desk office" : "Your rail"}
            </Link>
          ) : (
            <>
              <Link className={btnOnGraphite} href="/login">
                Sign in
              </Link>
              <Link className={btnOnGraphite} href="/register">
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export function SiteFooter({ company, email }: { company: string; email: string }) {
  return (
    <footer className="mt-16 border-t border-line bg-graphite text-on-graphite">
      <div className="mx-auto grid max-w-6xl gap-6 px-6 py-10 sm:grid-cols-3">
        <div>
          <p className="font-display text-2xl">{company}</p>
          <p className="mt-2 text-sm text-on-graphite/80">
            A paste bench for daily wearable rows and a week-versus-prior-week average. Not a diagnosis.
          </p>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-cyan">Desk</p>
          <p className="mt-2">{email}</p>
          <p className="mt-3">
            <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link> · <Link href="/disclaimer">Disclaimer</Link>
          </p>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-cyan">Contact</p>
          <p className="mt-2">Imran Ahmed</p>
          <p>
            <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>
          </p>
          <p>
            <a href="https://github.com/imranbru99">github.com/imranbru99</a>
          </p>
        </div>
      </div>
    </footer>
  );
}
