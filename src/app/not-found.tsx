import Link from "next/link";
import { btnPrimary } from "@/components/styles";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-6 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan">404</p>
      <h1 className="mt-2 font-display text-4xl">That day is not on the rail.</h1>
      <p className="mt-3 text-muted">Check the address, or return to the public rail.</p>
      <Link className={`${btnPrimary} mt-6`} href="/">
        Home
      </Link>
    </div>
  );
}
