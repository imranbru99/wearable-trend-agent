import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
import { SAMPLE_ROWS } from "../src/lib/constants";
import { utcDay } from "../src/lib/dates";
import { PERMISSIONS, STAFF_EXCLUDED, USER_PERMISSIONS } from "../src/lib/permissions";
import { directionSentence } from "../src/lib/format";
import { draftTrends } from "../src/lib/trend";

const prisma = new PrismaClient();

const points = SAMPLE_ROWS.map((row) => {
  const day = utcDay(row.day);
  if (!day) throw new Error(`Sample day ${row.day} is not a real date.`);
  return { ...row, day };
});

const drafts = draftTrends(points);
const steps = drafts.find((item) => item.metric === "steps");
const pulse = drafts.find((item) => item.metric === "restingHr");
const sleep = drafts.find((item) => item.metric === "sleepMinutes");
if (!steps || steps.direction !== "up") throw new Error("Sample steps trend must be up.");
if (!pulse || pulse.direction !== "flat") throw new Error("Sample resting heart rate trend must be flat.");
if (!sleep || sleep.direction !== "down") throw new Error("Sample sleep trend must be down.");

async function main() {
  await prisma.job.deleteMany();
  await prisma.trend.deleteMany();
  await prisma.dayRow.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.user.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.role.deleteMany();
  await prisma.permission.deleteMany();

  const permissions = new Map<string, string>();
  for (const item of PERMISSIONS) {
    const row = await prisma.permission.create({ data: item });
    permissions.set(item.key, row.id);
  }

  const adminRole = await prisma.role.create({
    data: {
      name: "ADMIN",
      description: "Full office control for this Traceweek install, including role permissions, account deletion, and the trendEnabled flag.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      name: "STAFF",
      description: "Can read the rail, run TREND_WEEK jobs, and edit accounts. Cannot edit roles or delete users.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      name: "USER",
      description: "Can paste their own day rows, read their own trends, and download their own CSV.",
    },
  });

  const allKeys = PERMISSIONS.map((item) => item.key);
  const blocked = new Set<string>(STAFF_EXCLUDED);
  const staffKeys = allKeys.filter((key) => !blocked.has(key));
  await prisma.rolePermission.createMany({
    data: [
      ...allKeys.map((key) => ({ roleId: adminRole.id, permissionId: permissions.get(key)! })),
      ...staffKeys.map((key) => ({ roleId: staffRole.id, permissionId: permissions.get(key)! })),
      ...USER_PERMISSIONS.map((key) => ({ roleId: userRole.id, permissionId: permissions.get(key)! })),
    ],
  });

  const password = {
    admin: await bcrypt.hash("Admin12345!", 10),
    staff: await bcrypt.hash("Staff12345!", 10),
    user: await bcrypt.hash("User12345!", 10),
  };

  const admin = await prisma.user.create({
    data: {
      email: "admin@traceweek.test",
      name: "Amina Qureshi",
      passwordHash: password.admin,
      roleId: adminRole.id,
      phone: "+880 1700 000 221",
      address: "Office desk, Dhaka",
      wristNote: "Office account. No personal watch log.",
      notifyOnTrend: false,
    },
  });
  const staff = await prisma.user.create({
    data: {
      email: "staff@traceweek.test",
      name: "Leo Martins",
      passwordHash: password.staff,
      roleId: staffRole.id,
      phone: "+880 1700 000 448",
      address: "Review bench",
      wristNote: "Staff review seat",
      notifyOnTrend: true,
    },
  });
  const member = await prisma.user.create({
    data: {
      email: "user@traceweek.test",
      name: "Nora Hale",
      passwordHash: password.user,
      roleId: userRole.id,
      phone: "+880 1700 000 905",
      address: "Walk-up studio",
      wristNote: "Graphite band, exported by hand",
      notifyOnTrend: true,
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "companyName", value: "Traceweek" },
      { key: "supportEmail", value: "desk@traceweek.test" },
      { key: "trendEnabled", value: "true" },
    ],
  });

  for (const row of points) {
    await prisma.dayRow.create({
      data: {
        userId: member.id,
        day: row.day,
        steps: row.steps,
        restingHr: row.restingHr,
        sleepMinutes: row.sleepMinutes,
        note: "",
        source: "seed",
      },
    });
  }

  for (const draft of drafts) {
    await prisma.trend.create({ data: { userId: member.id, ...draft } });
  }

  const summary = drafts.map((draft) => directionSentence(draft.metric, draft.direction, draft.delta)).join(" ");
  await prisma.job.create({
    data: {
      type: "TREND_WEEK",
      payload: JSON.stringify({ userId: member.id }),
      status: "completed",
      attempts: 1,
      result: summary,
      subjectId: member.id,
      createdById: admin.id,
      runAt: new Date("2026-12-05T18:00:00.000Z"),
    },
  });
  await prisma.job.create({
    data: {
      type: "TREND_WEEK",
      payload: JSON.stringify({ userId: member.id }),
      status: "pending",
      attempts: 0,
      subjectId: member.id,
      createdById: staff.id,
      runAt: new Date("2026-12-20T09:00:00.000Z"),
    },
  });

  await prisma.notification.create({
    data: {
      userId: member.id,
      title: "Week comparison stored",
      body: `${summary} This is an average change, not a health reading.`,
    },
  });
  await prisma.notification.create({
    data: {
      userId: staff.id,
      title: "Sample rail is loaded",
      body: "Nora Hale has 14 seeded days. The pending TREND_WEEK job is dated 20 December 2026 and will not run until that time.",
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: admin.id,
      action: "seed.load",
      entity: "DayRow",
      entityId: member.id,
      detail: "Loaded 14 sample days for user@traceweek.test and stored the first week comparison.",
    },
  });

  await prisma.contactMessage.create({
    data: {
      name: "Farah Rahman",
      email: "farah@example.test",
      subject: "CSV column order",
      message: "I paste from a spreadsheet. Please confirm the columns stay day, steps, resting heart rate, then sleep minutes.",
      userId: null,
    },
  });

  await prisma.blogPost.createMany({
    data: [
      {
        slug: "two-windows",
        title: "How Traceweek cuts two windows",
        excerpt: "The recent window is the latest pasted day plus the six days before it. The prior window is the seven days before that.",
        authorName: "Traceweek desk",
        published: true,
        publishedAt: new Date("2026-11-18T00:00:00.000Z"),
        content: `Traceweek does not smooth a chart and it does not score a person. It finds the latest day that has a row, then builds two calendar windows of seven dates each.

The recent window includes that latest day and the six dates before it. The prior window is the seven dates immediately before the recent window. A row counts only if its calendar day falls inside the window. Missing dates are left out of the average, and the stored trend records how many rows were present.

The average is the arithmetic mean: add the values, divide by the count. Delta is the recent average minus the prior average, rounded to two decimal places. Direction is up when delta is positive and outside the flat band, down when delta is negative and outside the band, and flat when the absolute change sits inside the band.

The demo account uses 22 November 2026 through 5 December 2026. On that sample, steps go up, resting heart rate stays flat, and sleep minutes go down. Those words describe the averages. They do not describe a condition.`,
      },
      {
        slug: "flat-is-a-band",
        title: "Flat is a band, not a normal range",
        excerpt: "A one-beat wobble in resting heart rate stays flat. The band is a fixed writing rule so tiny changes do not look like a new direction.",
        authorName: "Traceweek desk",
        published: true,
        publishedAt: new Date("2026-11-25T00:00:00.000Z"),
        content: `People paste wearable numbers that wobble by a step count, a beat, or a few minutes of sleep. If every wobble became up or down, the rail would flicker. Traceweek uses a fixed band.

Steps are flat when the absolute change is under 200 steps. Resting heart rate is flat when the absolute change is under 1 beat per minute. Sleep minutes are flat when the absolute change is under 12 minutes. Cross the band and the direction becomes up or down, matching the sign of recent average minus prior average.

The band is written in the program and on the method page. It is not a clinical cutoff, not a target, and not something staff can retune into a "healthy zone." Storage limits on the paste form are separate: they reject a heart-rate field that looks like a step count. They are not ranges for a body.

Read the direction as a comparison of two averages you already exported from a watch. If you want a reading about health, ask a clinician. Traceweek will not supply one.`,
      },
      {
        slug: "paste-bench",
        title: "Paste the export, keep the watch offline",
        excerpt: "Traceweek has no device connection. You copy rows from a spreadsheet and the server stores the four columns you sent.",
        authorName: "Traceweek desk",
        published: true,
        publishedAt: new Date("2026-12-02T00:00:00.000Z"),
        content: `A wearable already did the counting. Traceweek starts after that, when you have a table. Copy the rows. Each line needs a day as YYYY-MM-DD, steps, resting heart rate, and sleep minutes. A header is ignored. Commas, tabs, and semicolons are accepted. Sixty lines is the paste limit.

If the same day appears twice in one paste, the paste is refused so you can decide which line to keep. If the day already exists on your account, the new line replaces the stored numbers and marks the source as paste.

Saving rows queues one TREND_WEEK job when trendEnabled is true. A second save while a job is still pending does not stack another job for the same account. Running due jobs writes a new trend row for each metric. Older trend rows stay so you can see what was stored last time.

Turn trendEnabled off and the rows still save. The job is not queued, and a due job fails with a clear flag message instead of inventing a direction.`,
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Nia Pell",
        role: "Night-shift baker",
        quote: "I paste seven mornings at once. Traceweek says whether steps went up against the week before. It never tells me I slept well.",
        sortOrder: 1,
        published: true,
      },
      {
        name: "Omar Voss",
        role: "Route walker",
        quote: "The flat band kept a one-beat change in resting heart rate from looking like a new direction. I still have the raw rows.",
        sortOrder: 2,
        published: true,
      },
      {
        name: "Helen Cho",
        role: "Studio manager",
        quote: "Staff can open the queue and the CSV. They cannot delete my account or rewrite who holds which permission.",
        sortOrder: 3,
        published: true,
      },
    ],
  });

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Solo",
        price: "0",
        period: "month",
        description: "One person, the paste bench, and a CSV of the rows on that account.",
        features: "Own day rows\nOwn trends\nCSV download\nNo card is charged on this install",
        highlighted: false,
        sortOrder: 1,
      },
      {
        name: "Bench",
        price: "18",
        period: "month",
        description: "A notice when TREND_WEEK finishes, for someone who pastes on a schedule.",
        features: "Everything in Solo\nNotices when a comparison is stored\nJournal access\nStill no diagnosis",
        highlighted: true,
        sortOrder: 2,
      },
      {
        name: "Desk",
        price: "42",
        period: "month",
        description: "A staff seat that can read rows and run jobs, without role edits or user deletion.",
        features: "Staff office\nTREND_WEEK queue\nAudit log\nRoles stay with an admin",
        highlighted: false,
        sortOrder: 3,
      },
    ],
  });

  await prisma.mediaAsset.createMany({
    data: [
      {
        name: "Week rail",
        path: "/media/week-rail.svg",
        mime: "image/svg+xml",
        note: "Graphite bars for the prior window, cyan bars for the recent window.",
      },
      {
        name: "Graphite mark",
        path: "/media/graphite-mark.svg",
        mime: "image/svg+xml",
        note: "Small mark used as a static file beside the generated icon.",
      },
    ],
  });

  console.log(
    `Seeded Traceweek for ${member.email}. Steps ${steps!.direction} (${steps!.delta}), pulse ${pulse!.direction} (${pulse!.delta}), sleep ${sleep!.direction} (${sleep!.delta}).`,
  );
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
