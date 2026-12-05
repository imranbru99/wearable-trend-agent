import { PageIntro, Paragraphs } from "@/components/ui";
import { DISCLAIMER } from "@/lib/constants";

export const metadata = { title: "Disclaimer" };

export default function DisclaimerPage() {
  return (
    <div>
      <PageIntro kicker="Disclaimer" title="Arithmetic is not a diagnosis" lede="The same notice is shown on the trend pages inside the rail." />
      <Paragraphs text={DISCLAIMER} />
      <Paragraphs
        text={`Up means the recent average is higher than the prior average by more than the flat band. Down means it is lower by more than the band. Flat means the change sits inside the band. A higher resting heart rate is "up" as a number. Traceweek does not translate that into better, worse, fit, or unwell.

If you have a question about symptoms, training load, or sleep, ask a clinician. Do not use a stored delta as a reason to start, stop, or change care.`}
      />
    </div>
  );
}
