import { PageIntro, Paragraphs } from "@/components/ui";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <div>
      <PageIntro kicker="Terms" title="A log and a subtraction" lede="Using Traceweek means you accept that the product stores numbers and compares averages." />
      <Paragraphs
        text={`You are responsible for the rows you paste. Traceweek will refuse a line that fails the storage bounds, and it will refuse a paste that repeats a day. Those checks protect the table. They do not review whether a number is desirable.

TREND_WEEK runs only when trendEnabled is true. A direction can be wrong for your purpose if a window is missing days, because the average uses the rows that are present and records the counts. Read the counts on the trend page before you quote a delta.

The software is not a medical device. It does not diagnose a disease. Plans shown on the pricing page are labels. This install does not bill a card.

Admin accounts can delete users. Keep at least one active admin. Staff accounts cannot change role permissions.`}
      />
    </div>
  );
}
