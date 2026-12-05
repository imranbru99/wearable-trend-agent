import { PageIntro } from "@/components/ui";

export const metadata = { title: "Paste guide" };

const SAMPLE = `day,steps,restingHr,sleepMinutes
2026-11-22,6420,63,468
2026-11-23,7104,62,451`;

export default function PasteGuidePage() {
  return (
    <div>
      <PageIntro
        kicker="Paste"
        title="Four columns, one day per line"
        lede="Copy from a spreadsheet. Traceweek does not connect to the watch."
      />
      <pre className="overflow-x-auto border border-line bg-graphite p-4 font-mono text-sm text-on-graphite">{SAMPLE}</pre>
      <ul className="mt-6 grid max-w-3xl list-disc gap-2 pl-5 leading-7">
        <li>A first line that is not a date is treated as a header and skipped.</li>
        <li>Split fields with a comma, a semicolon, a tab, or two or more spaces.</li>
        <li>Steps must be a whole number from 0 to 100000.</li>
        <li>Resting heart rate must be a whole number from 30 to 220.</li>
        <li>Sleep minutes must be a whole number from 0 to 1440.</li>
        <li>Those bounds reject a mistyped unit. They are not healthy ranges.</li>
        <li>At most 60 lines are accepted in one paste.</li>
        <li>An optional fifth field is stored as a note, trimmed to 180 characters.</li>
      </ul>
    </div>
  );
}
