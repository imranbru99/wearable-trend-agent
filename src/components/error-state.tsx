"use client";

import { btnPrimary } from "@/components/styles";

export function ErrorState({ reset }: { reset: () => void }) {
  return (
    <div className="mx-auto max-w-xl px-6 py-16">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cyan">Rail interrupted</p>
      <h1 className="mt-2 font-display text-4xl">This page did not finish.</h1>
      <p className="mt-3 text-muted">Your day rows are unchanged. Try the page again, or open the server note once the app responds.</p>
      <button className={`${btnPrimary} mt-6`} type="button" onClick={() => reset()}>
        Try again
      </button>
    </div>
  );
}
