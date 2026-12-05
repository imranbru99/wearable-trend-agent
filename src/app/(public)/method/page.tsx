import { Ledger, PageIntro } from "@/components/ui";
import { FLAT_BAND, METRIC_LABEL, SAMPLE_ROWS } from "@/lib/constants";
import { formatDay, utcDay } from "@/lib/dates";
import { formatAvg, formatDelta } from "@/lib/format";
import { draftTrends } from "@/lib/trend";

export const metadata = { title: "Method" };

export default function MethodPage() {
  const drafts = draftTrends(SAMPLE_ROWS.map((row) => ({ ...row, day: utcDay(row.day)! })));
  return (
    <div className="grid gap-8">
      <PageIntro
        kicker="Method"
        title="Recent average minus prior average"
        lede="The latest pasted day closes the recent window. Six dates sit behind it. Seven dates sit behind that. Delta is rounded to two decimal places."
      />
      <ol className="grid max-w-3xl list-decimal gap-3 pl-5 leading-7">
        <li>Find the newest day that has a row for the account.</li>
        <li>Recent window: that day and the six calendar days before it.</li>
        <li>Prior window: the seven calendar days before the recent window.</li>
        <li>Average only the rows whose day falls in the window. Record the count.</li>
        <li>Delta = recent average − prior average.</li>
        <li>If the absolute delta is inside the flat band, the direction is flat. Otherwise it follows the sign.</li>
      </ol>
      <p className="max-w-3xl leading-7">
        A window with zero rows cannot be compared. The job stops and says so. A window with fewer than seven rows still averages the rows it has, and the trend page shows the count so you can see the gap.
      </p>
      <h2 className="font-display text-3xl">Worked sample</h2>
      <Ledger columns={["Metric", "Prior average", "Recent average", "Delta", "Band", "Direction"]}>
        {drafts.map((draft) => (
          <tr key={draft.metric}>
            <td>{METRIC_LABEL[draft.metric]}</td>
            <td>{formatAvg(draft.metric, draft.priorAvg)}</td>
            <td>{formatAvg(draft.metric, draft.currentAvg)}</td>
            <td>{formatDelta(draft.metric, draft.delta)}</td>
            <td>{FLAT_BAND[draft.metric]}</td>
            <td>{draft.direction}</td>
          </tr>
        ))}
      </Ledger>
      <p className="text-sm text-muted">
        Windows run {formatDay(drafts[0].priorStart)} to {formatDay(drafts[0].priorEnd)} and {formatDay(drafts[0].recentStart)} to{" "}
        {formatDay(drafts[0].recentEnd)}. The same rows are seeded on user@traceweek.test.
      </p>
    </div>
  );
}
