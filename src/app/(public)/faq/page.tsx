import { PageIntro } from "@/components/ui";

export const metadata = { title: "FAQ" };

const ITEMS = [
  ["Does a direction diagnose anything?", "No. Up, down, and flat describe recent average minus prior average. The trend page repeats the disclaimer."],
  ["What if I skip a day?", "The missing date is left out of the average. The trend stores how many rows were in each window."],
  ["Why did the job not run?", "trendEnabled may be false, the job may be scheduled later, or one of the two windows may have no rows."],
  ["Can staff delete my account?", "No. Deletion requires users.delete, and that permission is kept off the staff role. Staff also cannot edit roles."],
  ["Does the paste talk to my watch?", "No. You copy rows yourself. There is no device connection in this install."],
  ["Where do messages go?", "The contact form writes a row the office can open. It does not send email."],
];

export default function FaqPage() {
  return (
    <div>
      <PageIntro kicker="FAQ" title="Short answers from the desk" />
      <dl className="grid max-w-3xl gap-6">
        {ITEMS.map(([q, a]) => (
          <div key={q}>
            <dt className="font-display text-2xl">{q}</dt>
            <dd className="mt-2 leading-7 text-muted">{a}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
