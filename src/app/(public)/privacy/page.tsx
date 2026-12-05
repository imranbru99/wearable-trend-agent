import { PageIntro, Paragraphs } from "@/components/ui";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <div>
      <PageIntro kicker="Privacy" title="Rows stay on this install" lede="Traceweek is a local SQLite log with signed-in accounts. It is not a clinic privacy notice." />
      <Paragraphs
        text={`An account stores a name, email, password hash, optional phone and address, a short wrist note, and a preference for trend notices. Day rows store a calendar day, steps, resting heart rate, sleep minutes, a note, and whether the row came from a form, a paste, or the seed.

Sessions use an httpOnly cookie signed with jose. The password itself is not stored. Audit rows record actions such as sign-in, paste, and settings changes.

There is no wearable pairing and no outbound sync. CSV download is an action you take while signed in. Contact messages stay in the office list. To remove an account, an admin uses the delete control. Staff do not have that control.

Questions about this install can go to me@imrandev.bd.`}
      />
    </div>
  );
}
