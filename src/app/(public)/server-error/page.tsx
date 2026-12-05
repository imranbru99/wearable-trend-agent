import Link from "next/link";
import { btnPrimary } from "@/components/styles";

export const metadata = { title: "Server note" };

export default function ServerErrorPage() {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan">Server note</p>
      <h1 className="mt-2 font-display text-4xl">The page stopped before it could finish.</h1>
      <p className="mt-3 max-w-xl leading-7 text-muted">
        This is a written note, not an error route. Day rows are not rolled back by opening it. Retry the page you wanted, or return home and sign in again if the session cookie was cleared.
      </p>
      <Link className={`${btnPrimary} mt-6`} href="/">
        Home
      </Link>
    </div>
  );
}
