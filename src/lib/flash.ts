export const ERRORS: Record<string, string> = {
  credentials: "Email or password does not match.",
  email: "Enter a valid email address.",
  password: "Use a password between 8 and 72 characters.",
  "password-match": "The password and confirmation do not match.",
  "password-current": "The current password does not match.",
  name: "Enter a name between 2 and 80 characters.",
  taken: "That email is already used.",
  inactive: "This account is inactive. Ask an admin to restore it.",
  fields: "Check the form and try again.",
  phone: "Phone may include digits, spaces, and + ( ) . - and must be 7 to 30 characters.",
  address: "Address must be 160 characters or fewer.",
  note: "The note must be 180 characters or fewer.",
  forbidden: "Your role cannot do that.",
  "trend-off": "trendEnabled is false. Rows can still be saved. TREND_WEEK jobs will not run until the flag is on.",
  missing: "That record was not found.",
  slug: "Use a slug of lowercase letters, numbers, and hyphens.",
  "slug-taken": "That slug is already used.",
  setting: "Check the setting values.",
  subject: "Enter a subject between 3 and 120 characters.",
  message: "Enter a message between 10 and 4,000 characters.",
  confirm: "Confirm the deletion before continuing.",
  "user-missing": "That user was not found.",
  "user-self": "You cannot delete, deactivate, or change the role on your own account from this form.",
  "user-last-admin": "Traceweek must keep at least one active admin.",
  "user-admin": "Staff cannot change an admin account.",
  "user-role": "Choose a role you are allowed to assign.",
  "role-missing": "That role was not found.",
  title: "Enter a title between 2 and 140 characters.",
  excerpt: "Enter an excerpt between 20 and 280 characters.",
  content: "Enter the note between 40 and 12,000 characters.",
  quote: "Enter a quote between 20 and 400 characters.",
  price: "Enter a price label such as 0, 18, or 42.",
  features: "Add at least one feature, one per line.",
  media: "Enter a media name and a mime type.",
  path: "Path must look like /media/week-rail.svg.",
  "sort-order": "Sort order must be a whole number from 0 to 999.",
  "staff-guard": "Staff cannot hold users.delete or roles.write.",
  owner: "Choose an active account.",
  day: "Enter a real calendar day as YYYY-MM-DD between 2000 and 2100.",
  "day-taken": "That account already has a row on that day. Edit the existing row.",
  steps: "Steps must be a whole number from 0 to 100000. That limit rejects a mistyped unit. It is not a healthy range.",
  hr: "Resting heart rate must be a whole number from 30 to 220. That limit rejects a mistyped unit. It is not a healthy range.",
  sleep: "Sleep minutes must be a whole number from 0 to 1440. That limit rejects a mistyped unit. It is not a healthy range.",
  "paste-empty": "Paste at least one day row.",
  "paste-limit": "Paste at most 60 day rows at a time.",
  "paste-line": "Each row needs a day, steps, resting heart rate, and sleep minutes.",
  "paste-day": "The day must be YYYY-MM-DD.",
  "paste-steps": "Steps must be a whole number from 0 to 100000.",
  "paste-hr": "Resting heart rate must be a whole number from 30 to 220.",
  "paste-sleep": "Sleep minutes must be a whole number from 0 to 1440.",
  "paste-repeat": "That day appears twice in the paste. Keep one row per day.",
  "empty-log": "Add day rows before a week comparison can be stored.",
  "short-window": "Each seven-day window needs at least one row. Paste the prior week as well as the recent week.",
  wrist: "The wrist note must be 120 characters or fewer.",
};

export const NOTICES: Record<string, string> = {
  created: "Saved.",
  saved: "Changes saved. A TREND_WEEK job is queued when trendEnabled is on.",
  "saved-frozen": "Changes saved. trendEnabled is false, so no trend job was queued.",
  deleted: "Deleted.",
  registered: "Account created. You are signed in.",
  "profile-saved": "Profile saved.",
  "password-changed": "Password changed.",
  "contact-sent": "Message received. The desk can read it in the app. No email is sent.",
  "notifications-read": "Notices marked read.",
  queued: "TREND_WEEK queued. Run due jobs to store the comparison.",
  "queue-frozen": "trendEnabled is false, so the job was not queued.",
  pasted: "Rows saved. A TREND_WEEK job is queued.",
  "pasted-frozen": "Rows saved. trendEnabled is false, so no trend job was queued.",
  "settings-saved": "Settings saved.",
  "role-saved": "Role permissions saved. Staff still cannot receive users.delete or roles.write.",
  "user-saved": "User account saved.",
  "user-created": "User account created.",
  "jobs-ran": "Due jobs finished.",
  "post-saved": "Journal note saved.",
  "content-saved": "Content saved.",
};

export function flashError(code: string | undefined, line?: string) {
  if (!code) return null;
  const message = ERRORS[code];
  if (!message) return null;
  if (line && /^\d{1,4}$/.test(line)) return `Line ${line}: ${message}`;
  return message;
}

export function flashNotice(code: string | undefined) {
  if (!code) return null;
  return NOTICES[code] ?? null;
}

export function jobSummary(processed: string | undefined, completed: string | undefined, failed: string | undefined) {
  if (processed === undefined) return null;
  const values = [processed, completed ?? "0", failed ?? "0"].map((item) => Number(item));
  if (values.some((item) => !Number.isInteger(item) || item < 0 || item > 1000)) return null;
  const [ran, done, bad] = values;
  return `Processed ${ran} due job${ran === 1 ? "" : "s"}: ${done} completed, ${bad} failed.`;
}
