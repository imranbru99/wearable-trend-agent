import { PageIntro } from "@/components/ui";
import { panelClass } from "@/components/styles";
import { FLAT_BAND } from "@/lib/constants";

export const metadata = { title: "Bands" };

export default function BandsPage() {
  return (
    <div>
      <PageIntro
        kicker="Bands"
        title="When a change stays flat"
        lede="The band is a writing rule so a tiny wobble does not flip the direction. It is not a healthy range."
      />
      <div className="grid gap-4 md:grid-cols-3">
        <article className={panelClass}>
          <h2 className="font-display text-2xl">Steps</h2>
          <p className="mt-2 font-display text-4xl text-cyan">{FLAT_BAND.steps}</p>
          <p className="mt-2 leading-7">Flat when the absolute change in the seven-day average is under 200 steps.</p>
        </article>
        <article className={panelClass}>
          <h2 className="font-display text-2xl">Resting heart rate</h2>
          <p className="mt-2 font-display text-4xl text-cyan">{FLAT_BAND.restingHr} bpm</p>
          <p className="mt-2 leading-7">Flat when the absolute change is under 1 beat per minute.</p>
        </article>
        <article className={panelClass}>
          <h2 className="font-display text-2xl">Sleep minutes</h2>
          <p className="mt-2 font-display text-4xl text-cyan">{FLAT_BAND.sleepMinutes}</p>
          <p className="mt-2 leading-7">Flat when the absolute change is under 12 minutes.</p>
        </article>
      </div>
      <p className="mt-8 max-w-3xl leading-7">
        Crossing a band does not mean the week was good or poor. Up and down follow the sign of the subtraction. Staff cannot edit these numbers from settings. trendEnabled only decides whether the job is allowed to run.
      </p>
    </div>
  );
}
