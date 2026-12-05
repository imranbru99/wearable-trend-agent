import { PageIntro, Paragraphs } from "@/components/ui";

export const metadata = { title: "Accessibility" };

export default function AccessibilityPage() {
  return (
    <div>
      <PageIntro kicker="Accessibility" title="Direction is written, not only colored" />
      <Paragraphs
        text={`Up, down, and flat are text labels. Cyan, graphite, and a dashed outline repeat the same words. Do not rely on color alone.

The public header, the personal rail, and the office each expose a skip link to the main region. Focus is a cyan outline. The theme control switches graphite mist and night rail and stores the choice in this browser.

Tables scroll sideways on a narrow window instead of squeezing columns into unreadability. Form errors are written above the form. The paste guide shows a sample in a monospace block.

If a page is hard to use, write to me@imrandev.bd and name the route.`}
      />
    </div>
  );
}
