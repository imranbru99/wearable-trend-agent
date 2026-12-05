import { PageIntro, Paragraphs } from "@/components/ui";

export const metadata = { title: "About" };

export default function AboutPage() {
  return (
    <div>
      <PageIntro
        kicker="About"
        title="A week rail for numbers you already have"
        lede="Traceweek is software for someone who exports a watch table and wants the last seven days set beside the seven days before them."
      />
      <Paragraphs
        text={`The product is named for that pair of weeks. Graphite marks the prior window. Cyan marks the recent window. The office, the personal rail, and the public pages share that split so a direction is never shown as a bare arrow.

Imran Ahmed maintains this install. The contact on the footer is a person, not a clinic desk. Mail goes to me@imrandev.bd. The source identity is https://github.com/imranbru99.

Traceweek does not pair with a device, does not import a vendor cloud, and does not score recovery. If trendEnabled is turned off, the rows remain and the comparison job stops. That flag is an office setting, not a medical mode.`}
      />
    </div>
  );
}
