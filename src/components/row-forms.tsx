import { createRowAction, deleteRowAction, pasteRowsAction, updateRowAction } from "@/server/row-actions";
import { Field } from "@/components/ui";
import { btnDanger, btnPrimary, inputClass } from "@/components/styles";

export function DayForm({
  action,
  fail,
  userId,
  defaults,
  submitLabel,
}: {
  action: "create" | "update";
  fail: string;
  userId?: string;
  defaults?: { id?: string; day: string; steps: number; restingHr: number; sleepMinutes: number; note: string };
  submitLabel: string;
}) {
  const formAction = action === "create" ? createRowAction : updateRowAction;
  return (
    <form action={formAction} className="grid max-w-xl gap-4">
      <input type="hidden" name="fail" value={fail} />
      {defaults?.id ? <input type="hidden" name="id" value={defaults.id} /> : null}
      {userId ? <input type="hidden" name="userId" value={userId} /> : null}
      <Field label="Day" hint="Calendar date in YYYY-MM-DD. One row per person per day.">
        <input className={inputClass} name="day" type="date" required defaultValue={defaults?.day} />
      </Field>
      <Field label="Steps" hint="Whole number from 0 to 100000. A storage bound, not a target.">
        <input className={inputClass} name="steps" inputMode="numeric" required defaultValue={defaults?.steps} />
      </Field>
      <Field label="Resting heart rate" hint="Whole number from 30 to 220. A storage bound, not a healthy range.">
        <input className={inputClass} name="restingHr" inputMode="numeric" required defaultValue={defaults?.restingHr} />
      </Field>
      <Field label="Sleep minutes" hint="Whole number from 0 to 1440. A storage bound, not a sleep prescription.">
        <input className={inputClass} name="sleepMinutes" inputMode="numeric" required defaultValue={defaults?.sleepMinutes} />
      </Field>
      <Field label="Note" hint="Optional. 180 characters.">
        <input className={inputClass} name="note" defaultValue={defaults?.note} maxLength={180} />
      </Field>
      <button className={btnPrimary} type="submit">
        {submitLabel}
      </button>
    </form>
  );
}

export function PasteForm({ fail, userId, users }: { fail: string; userId?: string; users?: { id: string; email: string }[] }) {
  return (
    <form action={pasteRowsAction} className="grid max-w-3xl gap-4">
      <input type="hidden" name="fail" value={fail} />
      {users ? (
        <Field label="Account" hint="Staff with rows.write.all can paste into another active account.">
          <select className={inputClass} name="userId" defaultValue={userId} required>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.email}
              </option>
            ))}
          </select>
        </Field>
      ) : userId ? (
        <input type="hidden" name="userId" value={userId} />
      ) : null}
      <Field
        label="Daily rows"
        hint="One day per line: YYYY-MM-DD, steps, resting heart rate, sleep minutes. A header line is skipped. Commas, tabs, or semicolons all work."
      >
        <textarea className={`${inputClass} min-h-56 font-mono text-sm`} name="paste" required spellCheck={false} />
      </Field>
      <button className={btnPrimary} type="submit">
        Save pasted rows
      </button>
    </form>
  );
}

export function DeleteRowForm({ id, back }: { id: string; back: string }) {
  return (
    <form action={deleteRowAction} className="mt-8 grid max-w-xl gap-3 border border-line bg-elev p-4">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="back" value={back} />
      <p className="text-sm">Deleting a day removes it from both windows the next time TREND_WEEK runs.</p>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="confirm" value="yes" required />
        Delete this day row
      </label>
      <button className={btnDanger} type="submit">
        Delete row
      </button>
    </form>
  );
}
