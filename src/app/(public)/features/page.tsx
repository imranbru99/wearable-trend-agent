import { PageIntro } from "@/components/ui";
import { panelClass } from "@/components/styles";

export const metadata = { title: "Features" };

const ITEMS = [
  ["Paste bench", "Accepts a header, commas, tabs, or semicolons. Repeats in one paste are refused. An existing day is replaced."],
  ["Single day form", "Add or correct one calendar day when you do not want to paste a block."],
  ["Three metrics", "Steps, resting heart rate, and sleep minutes travel together on the same row so the windows always match."],
  ["TREND_WEEK", "A job stores metric, direction, and delta. Pending work for the same account is not duplicated."],
  ["Flat bands", "200 steps, 1 bpm, and 12 sleep minutes. Documented on the bands page and fixed in code."],
  ["CSV", "Download your rows. Staff with access can download another account from the export page."],
  ["Roles", "Admin, staff, and user. Staff cannot edit role permissions and cannot delete users."],
  ["Notices and audit", "A finished comparison can leave a notice. Sign-ins, pastes, and settings changes land in the audit log."],
];

export default function FeaturesPage() {
  return (
    <div>
      <PageIntro
        kicker="Features"
        title="What the rail actually does"
        lede="Each item below is a function in this install, not a promise about a body."
      />
      <div className="grid gap-4 md:grid-cols-2">
        {ITEMS.map(([title, copy]) => (
          <article key={title} className={panelClass}>
            <h2 className="font-display text-2xl">{title}</h2>
            <p className="mt-2 leading-7 text-muted">{copy}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
