import Link from "next/link";
import { btnPrimary } from "@/components/styles";

export const metadata = { title: "Forbidden" };

export default function ForbiddenPage() {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan">403</p>
      <h1 className="mt-2 font-display text-4xl">This seat cannot open that control.</h1>
      <p className="mt-3 max-w-xl leading-7 text-muted">
        Staff can review rows and run jobs. Staff cannot edit roles or delete users. A personal rail cannot open another account.
      </p>
      <Link className={`${btnPrimary} mt-6`} href="/desk">
        Back to the rail
      </Link>
    </div>
  );
}
