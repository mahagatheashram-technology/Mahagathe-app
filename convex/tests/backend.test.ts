/// <reference types="node" />
import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

// Scheduled boundary handlers are invoked explicitly below; fake only their
// timers so fixture jobs days in the future cannot keep Node alive.
beforeEach(context => { if ("mock" in context) context.mock.timers.enable({ apis: ["setTimeout"] }); });
import { convexTest } from "convex-test";
import type { TestConvex } from "convex-test";
import type { AgeBand } from "../../src/data/types";
import schema from "../schema";
import { api, internal } from "../_generated/api";
import { dayKey } from "../lib/logic";
import { riddleForDay } from "../../src/data/v14";
import * as fixtures from "../../src/data/fixtures";

const modules = {
  "../_generated/server.ts": () => import("../_generated/server"),
  "../v14.ts": () => import("../v14"),
  "../embeddings.ts": () => import("../embeddings"),
  "../profiles.ts": () => import("../profiles"),
  "../wisdom.ts": () => import("../wisdom"),
  "../sadhana.ts": () => import("../sadhana"),
  "../mandala.ts": () => import("../mandala"),
  "../meditation.ts": () => import("../meditation"),
  "../itihasa.ts": () => import("../itihasa"),
  "../sangha.ts": () => import("../sangha"),
  "../dana.ts": () => import("../dana"),
  "../cms.ts": () => import("../cms"),
  "../seed.ts": () => import("../seed"),
  "../clock.ts": () => import("../clock"),
};
type Backend = TestConvex<typeof schema>;

async function setup() {
  const t = convexTest(schema, modules);
  await t.mutation(internal.seed.run, {});
  await t.run(async ctx => {
    for (const job of await ctx.db.system.query("_scheduled_functions").collect()) await ctx.scheduler.cancel(job._id);
  });
  return t;
}
async function account(
  t: Backend,
  subject: string,
  ageBand: AgeBand = "25-44",
) {
  const client = t.withIdentity({
    subject,
    issuer: "https://clerk.test",
    tokenIdentifier: `https://clerk.test|${subject}`,
  });
  const id = await client.mutation(api.profiles.upsertFromIdentity, {
    ageBand,
  });
  return { client, id };
}
/** Round 2: a Bandhu whose Samatha access staff have approved (the state every Mandala test needs). */
async function practitioner(t: Backend, subject: string, ageBand: AgeBand = "25-44") {
  const result = await account(t, subject, ageBand);
  await t.run(async ctx => {
    await ctx.db.insert("meditationAccess", { userId: result.id, practice: "samatha", status: "approved", name: subject, phone: "+919000000000", city: "Bengaluru", createdAt: Date.now(), updatedAt: Date.now() });
  });
  return result;
}
async function staff(
  t: Backend,
  subject: string,
  roles: ("editor" | "reviewer" | "admin" | "practiceApprover")[],
) {
  const result = await account(t, subject);
  await t.mutation(internal.cms.setStaffRoles, { userId: result.id, roles });
  return result;
}
async function approvedSource(t: Backend) {
  const author = await staff(t, "author", ["editor", "reviewer"]);
  const reviewer = await staff(t, "reviewer", ["reviewer"]);
  const admin = await staff(t, "admin", ["admin"]);
  const sourceId = await author.client.mutation(api.cms.createDraft, {
    slug: "verified-source",
    payload: {
      table: "sources",
      data: {
        book: "Mahabharata",
        edition: "BORI critical edition",
        range: "Ādi 1.1–15",
        licenceStatus: "permitted",
        reviewDate: "2026-11-06",
        detail: "Reviewed independently",
        canon: "bori-critical-edition",
      },
    },
  });
  await author.client.mutation(api.cms.submitForReview, {
    table: "sources",
    slug: "verified-source",
  });
  await reviewer.client.mutation(api.cms.approve, {
    table: "sources",
    slug: "verified-source",
  });
  return {
    author,
    reviewer,
    admin,
    sourceId: sourceId as import("../_generated/dataModel").Id<"sources">,
  };
}

void test("seed refreshes stale demo event text from the fixture but never touches editorial rows", async () => {
  const t = await setup();
  const [demoSlug, editorialSlug] = ["ev-abhyudaya", "ev-yuva-class"];
  await t.run(async ctx => {
    for (const slug of [demoSlug, editorialSlug]) {
      const row = await ctx.db.query("events").withIndex("by_slug", q => q.eq("slug", slug)).unique();
      assert.ok(row);
      await ctx.db.patch(row._id, { place: "Mahagate Ashram", ...(slug === editorialSlug ? { demo: false } : {}) });
    }
  });
  await t.mutation(internal.seed.run, {});
  await t.mutation(internal.seed.run, {});
  const places = await t.run(async ctx => Promise.all([demoSlug, editorialSlug].map(async slug => (await ctx.db.query("events").withIndex("by_slug", q => q.eq("slug", slug)).unique())?.place)));
  assert.deepEqual(places, ["Mahagathe Ashram", "Mahagate Ashram"]);
});

void test("seed is idempotent, retains placeholders, and public APIs cover all fixture content", async () => {
  const t = await setup();
  const before = await t.run(async (ctx) =>
    Promise.all([
      ctx.db.query("sources").collect(),
      ctx.db.query("vakyams").collect(),
      ctx.db.query("episodes").collect(),
      ctx.db.query("appSettings").collect(),
    ]),
  );
  await t.mutation(internal.seed.run, {});
  const after = await t.run(async (ctx) =>
    Promise.all([
      ctx.db.query("sources").collect(),
      ctx.db.query("vakyams").collect(),
      ctx.db.query("episodes").collect(),
      ctx.db.query("appSettings").collect(),
    ]),
  );
  assert.deepEqual(after, before);
  assert.deepEqual(
    await t.query(api.wisdom.byId, { id: "vk-001" }),
    fixtures.vakyams[0],
  );
  assert.deepEqual(await t.query(api.sangha.parampara, {}), fixtures.parampara);
  assert.deepEqual(await t.query(api.sangha.pathways, {}), fixtures.pathways);
  assert.equal(
    (await t.query(api.itihasa.seasons, {})).length,
    fixtures.seasons.length,
  );
  assert.equal(
    (await t.query(api.itihasa.seasonEpisodes, { seasonId: "adi" })).length,
    fixtures.episodes.filter((e) => e.seasonId === "adi").length,
  );
  assert.deepEqual(
    await t.query(api.wisdom.smallStep, {}),
    fixtures.smallSteps[0],
  );
  assert.deepEqual(await t.query(api.wisdom.externalLinks, {}), fixtures.links);
  assert.equal((await t.query(api.dana.purposes, {})).currency, "INR");
  assert.deepEqual(await t.query(api.mandala.groupCount, {}), {
    todayCount: 0,
    cycleSittings: 0,
  });
});

void test("T-01/T-03/T-04: guest reads work; private writes and restricted media are refused", async () => {
  const t = await setup();
  assert.ok(await t.query(api.wisdom.today, {}));
  assert.equal(await t.query(api.profiles.me, {}), null);
  assert.equal(await t.query(api.mandala.active, {}), null);
  assert.equal((await t.query(api.sadhana.todayPractice, {}))?.access, "free");
  await assert.rejects(
    t.mutation(api.sadhana.getPracticeAudioUrl, { id: "intro-samatha" }),
    /Sign in/,
  );
  assert.equal(
    (await t.query(api.sadhana.practice, { id: "dhyanbhaari" }))?.locked,
    true,
  );
  await assert.rejects(
    t.mutation(api.sadhana.getPracticeAudioUrl, { id: "dhyanbhaari" }),
    /Sign in/,
  );
  await assert.rejects(
    t.mutation(api.mandala.start, {
      practiceId: "intro-samatha",
      rulesAccepted: true,
    }),
    /Sign in/,
  );
  await assert.rejects(
    t.mutation(api.sangha.register, { eventId: "ev-abhyudaya" }),
    /Sign in/,
  );
  await assert.rejects(
    t.mutation(api.dana.createDonation, {
      amount: 101,
      purposeId: "most-needed",
      clientRequestId: "guest",
    }),
    /Sign in/,
  );
});

void test("T-02/P-04: pending minors store no personal fields and cannot self-grant consent", async () => {
  const t = await setup();
  for (const ageBand of ["under13", "13-17"] as const) {
    const { client, id } = await account(t, ageBand, ageBand);
    await client.mutation(api.profiles.updateProfile, {
      patch: {
        displayName: "Do not store",
        roles: ["student"],
        reminderTime: "06:00",
        language: "hi",
      },
    });
    const profile = await t.run(async (ctx) =>
      ctx.db
        .query("profiles")
        .withIndex("by_user", (q) => q.eq("userId", id))
        .unique(),
    );
    assert.equal(profile?.guardianConsent, "pending");
    for (const field of ["displayName", "roles", "language", "reminderTime"])
      assert.equal(field in profile!, false);
    assert.equal(
      (await t.run(async (ctx) => ctx.db.get(id)))?.phoneMasked,
      undefined,
    );
    await assert.rejects(
      client.mutation(api.profiles.updateProfile, {
        patch: { ageBand: "25-44" },
      }),
      /support/,
    );
    await assert.rejects(
      client.mutation(api.profiles.setNotificationPref, {
        key: "dailyVakyam",
        value: true,
      }),
      /guardian consent/,
    );
    await assert.rejects(
      client.mutation(api.profiles.verifyGuardianConsent, {
        userId: id,
        consentVersion: "v1",
        evidenceRef: "fake",
      }),
      /admin|guardian consent/,
    );
    await t.mutation(internal.profiles.recordGuardianConsent, {
      userId: id,
      consentVersion: "v1",
      evidenceRef: "verified-proof",
    });
    await client.mutation(api.profiles.updateProfile, {
      patch: { displayName: "Consented student" },
    });
    assert.equal(
      (await client.query(api.profiles.me, {}))?.displayName,
      "Consented student",
    );
  }
});

void test("S-04/T-04: protected storage URL, guides, and profile enrollment respect grants, revocation, and expiry", async () => {
  const t = await setup();
  const { client, id } = await account(t, "sadhaka");
  const { client: admin } = await staff(t, "admin", ["admin"]);
  const storageId = await t.run(async (ctx) =>
    ctx.storage.store(new Blob(["approved audio"])),
  );
  await t.run(async (ctx) => {
    const original = await ctx.db.query('practices').withIndex('by_slug', q => q.eq('slug', 'dhyanbhaari')).unique();
    const { _id, _creationTime, ...fields } = original!;
    await ctx.db.insert('practices', { ...fields, slug: 'enrollment-test-practice', programId: 'samatha' });
    const practice = await ctx.db
      .query("practices")
      .withIndex("by_slug", (q) => q.eq("slug", "enrollment-test-practice"))
      .unique();
    await ctx.db.patch(practice!._id, {
      audioStorageId: storageId,
      description: "Restricted guide",
      preparation: ["Private preparation"],
    });
  });
  const locked = await client.query(api.sadhana.practice, { id: "enrollment-test-practice" });
  assert.equal(locked?.description, "");
  assert.deepEqual(locked?.preparation, []);
  assert.equal(JSON.stringify(locked).includes(storageId), false);
  await admin.mutation(api.cms.grantEnrollment, {
    userId: id,
    programId: "other",
    reason: "Different course",
  });
  await assert.rejects(
    client.mutation(api.sadhana.getPracticeAudioUrl, { id: "enrollment-test-practice" }),
    /approved by Mahagathe/,
  );
  await admin.mutation(api.cms.grantEnrollment, {
    userId: id,
    programId: "samatha",
    reason: "Teacher approval",
  });
  assert.equal(
    (await client.query(api.sadhana.practice, { id: "enrollment-test-practice" }))?.description,
    "Restricted guide",
  );
  assert.ok(
    await client.mutation(api.sadhana.getPracticeAudioUrl, { id: "enrollment-test-practice" }),
  );
  assert.equal((await client.query(api.profiles.me, {}))?.enrolled, true);
  await admin.mutation(api.cms.revokeEnrollment, {
    userId: id,
    programId: "samatha",
    reason: "Access ended",
  });
  await assert.rejects(
    client.mutation(api.sadhana.getPracticeAudioUrl, { id: "enrollment-test-practice" }),
    /approved by Mahagathe/,
  );
  await t.run(async (ctx) => {
    const enrollment = await ctx.db
      .query("enrollments")
      .withIndex("by_user_program", (q) =>
        q.eq("userId", id).eq("programId", "other"),
      )
      .unique();
    await ctx.db.patch(enrollment!._id, { expiry: Date.now() - 1 });
  });
  assert.equal((await client.query(api.profiles.me, {}))?.enrolled, false);
  assert.equal(
    (await t.run(async (ctx) => ctx.db.query("enrollmentAudit").collect()))
      .length,
    3,
  );
});

void test("T-05/T-06/T-07/S-09: retries create one completion, audit, and anonymous group increment", async () => {
  const t = await setup();
  const { client } = await practitioner(t, "sitter");
  await assert.rejects(
    client.mutation(api.mandala.start, {
      practiceId: "intro-samatha",
      rulesAccepted: false,
    }),
    /rules/,
  );
  const id = await client.mutation(api.mandala.start, {
    practiceId: "intro-samatha",
    rulesAccepted: true,
  });
  assert.equal(
    await client.mutation(api.mandala.start, {
      practiceId: "intro-samatha",
      rulesAccepted: true,
    }),
    id,
  );
  const first = await client.mutation(api.mandala.completeToday, {
    mandalaId: id,
  });
  assert.deepEqual(
    await client.mutation(api.mandala.completeToday, { mandalaId: id }),
    first,
  );
  assert.deepEqual(await client.mutation(api.mandala.completeToday, {}), first);
  assert.equal(first.day, dayKey(Date.now()));
  const rows = await t.run(async (ctx) => ({
    completions: await ctx.db.query("mandalaCompletions").collect(),
    audit: await ctx.db.query("mandalaAudit").collect(),
  }));
  assert.equal(rows.completions.length, 1);
  assert.equal(rows.audit.filter((row) => row.action === "complete").length, 1);
  assert.equal(rows.audit[1].timezone, "Asia/Kolkata");
  assert.deepEqual(await t.query(api.mandala.groupCount, {}), {
    todayCount: 1,
    cycleSittings: 1,
  });
  const second = await practitioner(t, "second");
  const secondId = await second.client.mutation(api.mandala.start, {
    practiceId: "intro-samatha",
    rulesAccepted: true,
  });
  await second.client.mutation(api.mandala.completeToday, {
    mandalaId: secondId,
  });
  assert.deepEqual(await t.query(api.mandala.groupCount, {}), {
    todayCount: 2,
    cycleSittings: 2,
  });
  const outsider = await practitioner(t, "outsider");
  await assert.rejects(
    outsider.client.mutation(api.mandala.completeToday, { mandalaId: id }),
    /No active/,
  );
  assert.equal((await client.query(api.mandala.active, {}))?.daysSat, 1);
});

void test("T-12: event capacity, repeat registration, cancellation and owner visibility", async () => {
  const t = await setup();
  const owner = await account(t, "owner");
  const first = await account(t, "first");
  const second = await account(t, "second");
  await t.run(async (ctx) => {
    const event = await ctx.db
      .query("events")
      .withIndex("by_slug", (q) => q.eq("slug", "ev-abhyudaya"))
      .unique();
    await ctx.db.patch(event!._id, {
      capacity: 1,
      startsAt: Date.now() + 86_400_000,
      ownerId: owner.id,
    });
  });
  const id = await first.client.mutation(api.sangha.register, {
    eventId: "ev-abhyudaya",
  });
  assert.equal(
    await first.client.mutation(api.sangha.register, {
      eventId: "ev-abhyudaya",
    }),
    id,
  );
  await assert.rejects(
    second.client.mutation(api.sangha.register, { eventId: "ev-abhyudaya" }),
    /full/,
  );
  assert.equal(
    (await first.client.query(api.sangha.events, {})).find(
      (row) => row.id === "ev-abhyudaya",
    )?.registered,
    true,
  );
  assert.equal(
    (await t.query(api.sangha.events, {})).find(
      (row) => row.id === "ev-abhyudaya",
    )?.registered,
    false,
  );
  assert.equal(
    (
      await owner.client.query(api.sangha.eventRegistrations, {
        eventId: "ev-abhyudaya",
      })
    ).length,
    1,
  );
  await assert.rejects(
    second.client.query(api.sangha.eventRegistrations, {
      eventId: "ev-abhyudaya",
    }),
    /owner/,
  );
  await first.client.mutation(api.sangha.unregister, {
    eventId: "ev-abhyudaya",
  });
  await first.client.mutation(api.sangha.unregister, {
    eventId: "ev-abhyudaya",
  });
  await second.client.mutation(api.sangha.register, {
    eventId: "ev-abhyudaya",
  });
});

void test("G-06: volunteer application needs consent and is retry-safe", async () => {
  const t = await setup();
  const { client } = await account(t, "volunteer");
  const args = {
    vibhagaId: "adhyaya",
    consentVersion: "v1",
    message: "Available weekends",
    name: "[Volunteer name]",
    phone: "+919876543210",
  };
  await assert.rejects(
    client.mutation(api.sangha.volunteerApply, { ...args, consent: false }),
    /Consent/,
  );
  const id = await client.mutation(api.sangha.volunteerApply, {
    ...args,
    consent: true,
  });
  assert.equal(
    await client.mutation(api.sangha.volunteerApply, {
      ...args,
      consent: true,
    }),
    id,
  );
});

void test("T-11/G-08: pending INR donations, safe retries, verified internal result, and owner reads", async () => {
  const t = await setup();
  const { client } = await account(t, "donor");
  const input = {
    amount: 101.25,
    purposeId: "most-needed",
    clientRequestId: "payment-1",
  };
  await assert.rejects(
    client.mutation(api.dana.createDonation, { ...input, currency: "USD" }),
    /FCRA/,
  );
  const donation = await client.mutation(api.dana.createDonation, input);
  assert.equal(donation.status, "pending");
  assert.deepEqual(
    await client.mutation(api.dana.createDonation, input),
    donation,
  );
  await assert.rejects(
    client.mutation(api.dana.createDonation, { ...input, amount: 200 }),
    /different donation/,
  );
  const donationId =
    donation.id as import("../_generated/dataModel").Id<"donations">;
  await assert.rejects(
    t.mutation(internal.dana.markDonationResult, {
      donationId,
      amountPaise: 1,
      currency: "INR",
      providerRef: "provider-1",
      status: "success",
    }),
    /does not match/,
  );
  const result = {
    donationId,
    amountPaise: 10125,
    currency: "INR",
    providerRef: "provider-1",
    status: "success" as const,
    receiptRef: "MGF-001",
  };
  await t.mutation(internal.dana.markDonationResult, result);
  await t.mutation(internal.dana.markDonationResult, result);
  assert.equal(
    (await client.query(api.dana.donation, { id: donationId }))?.status,
    "success",
  );
  await assert.rejects(
    t.mutation(internal.dana.markDonationResult, {
      ...result,
      status: "failed",
    }),
    /settled/,
  );
  const outsider = await account(t, "other-donor");
  assert.equal(
    await outsider.client.query(api.dana.donation, { id: donationId }),
    null,
  );
});

void test("T-08/T-09/T-10/C-1: source checks, independent review, publication, withdrawal and approved rollback", async () => {
  const t = await setup();
  const { author, reviewer, admin, sourceId } = await approvedSource(t);
  const id = await author.client.mutation(api.cms.createDraft, {
    slug: "reviewed-vakyam",
    payload: {
      table: "vakyams",
      data: {
        text: "Śāntanu and Gaṅgā",
        meaning: "An original paraphrase.",
        theme: "conduct",
        verbatim: false,
        attribution: "Verified archive",
        sourceId,
        publishDate: dayKey(Date.now()),
      },
    },
  });
  assert.ok(id);
  assert.equal(await t.query(api.wisdom.byId, { id: "reviewed-vakyam" }), null);
  await author.client.mutation(api.cms.submitForReview, {
    table: "vakyams",
    slug: "reviewed-vakyam",
  });
  await assert.rejects(
    author.client.mutation(api.cms.approve, {
      table: "vakyams",
      slug: "reviewed-vakyam",
    }),
    /own work/,
  );
  const versionId = await reviewer.client.mutation(api.cms.approve, {
    table: "vakyams",
    slug: "reviewed-vakyam",
  });
  await admin.client.mutation(api.cms.publish, {
    table: "vakyams",
    slug: "reviewed-vakyam",
  });
  assert.equal(
    (await t.query(api.wisdom.search, { text: "santanu and ganga" })).vakyams.length,
    1,
  );
  await admin.client.mutation(api.cms.archive, {
    table: "vakyams",
    slug: "reviewed-vakyam",
  });
  assert.equal(await t.query(api.wisdom.byId, { id: "reviewed-vakyam" }), null);
  await admin.client.mutation(api.cms.restoreApprovedVersion, { versionId });
  await admin.client.mutation(api.cms.publish, {
    table: "vakyams",
    slug: "reviewed-vakyam",
  });
  assert.ok(await t.query(api.wisdom.byId, { id: "reviewed-vakyam" }));
  await admin.client.mutation(api.cms.archive, {
    table: "sources",
    slug: "verified-source",
  });
  assert.equal(await t.query(api.wisdom.byId, { id: "reviewed-vakyam" }), null);
  await author.client.mutation(api.cms.createDraft, {
    slug: "sourceless",
    payload: {
      table: "practices",
      data: {
        title: "Draft practice",
        subtitle: "",
        description: "",
        durationSec: 60,
        access: "free",
        preparation: [],
        order: 10,
        programId: "samatha",
      },
    },
  });
  await author.client.mutation(api.cms.submitForReview, {
    table: "practices",
    slug: "sourceless",
  });
  await assert.rejects(
    reviewer.client.mutation(api.cms.approve, {
      table: "practices",
      slug: "sourceless",
    }),
    /approved.*source/,
  );
});

void test("T-10: future and expired published records never leak in queries", async () => {
  const t = await setup();
  await t.run(async (ctx) => {
    const row = await ctx.db
      .query("vakyams")
      .withIndex("by_slug", (q) => q.eq("slug", "vk-001"))
      .unique();
    await ctx.db.patch(row!._id, { publishAt: Date.now() + 86_400_000 });
  });
  assert.equal(await t.query(api.wisdom.byId, { id: "vk-001" }), null);
  await t.run(async (ctx) => {
    const row = await ctx.db
      .query("vakyams")
      .withIndex("by_slug", (q) => q.eq("slug", "vk-001"))
      .unique();
    await ctx.db.patch(row!._id, {
      publishAt: undefined,
      unpublishAt: Date.now() - 1,
    });
  });
  assert.equal(await t.query(api.wisdom.byId, { id: "vk-001" }), null);
  assert.equal(
    (await t.query(api.wisdom.byTheme, { theme: "inner-life" })).some(item => item.id === "vk-001"),
    false,
  );
  assert.equal(
    (await t.query(api.wisdom.themes, {})).find(
      (row) => row.theme === "inner-life",
    )?.count,
    // Only words already released (dated today or earlier) count.
    fixtures.vakyams.filter(item => item.theme === "inner-life" && item.id !== "vk-001" && item.date <= dayKey(Date.now())).length,
  );
});

void test("W-08/P-06/P-08: reading never regresses; preferences, export and deletion are private", async () => {
  const t = await setup();
  const { client, id } = await account(t, "reader");
  await client.mutation(api.profiles.updateProfile, {
    patch: { displayName: "Reader", language: "te", reminderTime: "07:30" },
  });
  await client.mutation(api.profiles.setNotificationPref, {
    key: "dailyVakyam",
    value: true,
  });
  assert.equal(
    (await client.query(api.profiles.notificationPrefs, {})).dailyVakyam,
    true,
  );
  await client.mutation(api.itihasa.saveReadingPosition, {
    episodeId: "adi-e1",
    progress: 0.7,
  });
  assert.equal(
    await client.mutation(api.itihasa.saveReadingPosition, {
      episodeId: "adi-e1",
      progress: 0.2,
    }),
    0.7,
  );
  assert.equal(
    (await client.query(api.itihasa.continueReading, {}))?.progress,
    0.7,
  );
  await assert.rejects(
    client.mutation(api.itihasa.saveReadingPosition, {
      episodeId: "adi-e1",
      progress: 2,
    }),
    /between/,
  );
  assert.equal(
    await client.mutation(api.wisdom.toggleSaved, {
      id: "vk-001",
      saved: true,
    }),
    true,
  );
  assert.equal(await client.query(api.wisdom.isSaved, { id: "vk-001" }), true);
  assert.equal((await client.query(api.wisdom.saved, {})).length, 1);
  const other = await account(t, "other");
  assert.equal((await other.client.query(api.wisdom.saved, {})).length, 0);
  const exported = JSON.parse(
    (await client.query(api.profiles.requestDataExport, {})).json,
  );
  assert.equal(exported.user._id, id);
  assert.equal(exported.profiles[0].displayName, "Reader");
  await client.mutation(api.profiles.deleteAccount, {});
  assert.equal(await client.query(api.profiles.me, {}), null);
  assert.equal(
    (await t.run(async (ctx) => ctx.db.query("readingPositions").collect()))
      .length,
    0,
  );
  assert.equal(
    (await t.run(async (ctx) => ctx.db.query("savedVakyams").collect())).length,
    0,
  );
});

void test("T-06: completions on either side of IST midnight receive separate server days and audit records", async (context) => {
  let now = Date.parse("2026-11-06T18:29:00.000Z");
  context.mock.method(Date, "now", () => now);
  const t = await setup();
  const { client } = await practitioner(t, "midnight-sitter");
  const mandalaId = await client.mutation(api.mandala.start, {
    practiceId: "intro-samatha",
    rulesAccepted: true,
  });
  const first = await client.mutation(api.mandala.completeToday, { mandalaId });
  now = Date.parse("2026-11-06T18:30:00.000Z");
  await t.mutation(internal.clock.tick, {});
  const second = await client.mutation(api.mandala.completeToday, {
    mandalaId,
  });
  assert.equal(first.day, "2026-11-06");
  assert.equal(second.day, "2026-11-07");
  assert.notEqual(first.id, second.id);
  assert.deepEqual(await t.query(api.mandala.groupCount, {}), {
    todayCount: 1,
    cycleSittings: 2,
  });
  assert.equal((await client.query(api.mandala.active, {}))?.streak, 2);
});

void test("T-07: 100 users contribute to a group count with no public identifiers", async () => {
  const t = await setup();
  for (let i = 0; i < 100; i += 1) {
    const { client } = await practitioner(t, `group-${i}`);
    const mandalaId = await client.mutation(api.mandala.start, {
      practiceId: "intro-samatha",
      rulesAccepted: true,
    });
    await client.mutation(api.mandala.completeToday, { mandalaId });
  }
  assert.deepEqual(await t.query(api.mandala.groupCount, {}), {
    todayCount: 100,
    cycleSittings: 100,
  });
  const aggregate = await t.run(async (ctx) =>
    ctx.db.query("groupCounts").collect(),
  );
  assert.equal(aggregate.length, 1);
  assert.equal("userId" in aggregate[0], false);
});

void test("T-05/T-12: concurrent completion retries and last-place registrations remain atomic", async () => {
  const t = await setup();
  const first = await practitioner(t, "race-first");
  const second = await practitioner(t, "race-second");
  const mandalaId = await first.client.mutation(api.mandala.start, {
    practiceId: "intro-samatha",
    rulesAccepted: true,
  });
  const completions = await Promise.all([
    first.client.mutation(api.mandala.completeToday, { mandalaId }),
    first.client.mutation(api.mandala.completeToday, { mandalaId }),
  ]);
  assert.deepEqual(completions[0], completions[1]);
  assert.equal((await t.query(api.mandala.groupCount, {})).todayCount, 1);
  await t.run(async (ctx) => {
    const event = await ctx.db
      .query("events")
      .withIndex("by_slug", (q) => q.eq("slug", "ev-abhyudaya"))
      .unique();
    await ctx.db.patch(event!._id, {
      capacity: 1,
      startsAt: Date.now() + 86_400_000,
    });
  });
  const registrations = await Promise.allSettled([
    first.client.mutation(api.sangha.register, { eventId: "ev-abhyudaya" }),
    second.client.mutation(api.sangha.register, { eventId: "ev-abhyudaya" }),
  ]);
  assert.equal(
    registrations.filter((result) => result.status === "fulfilled").length,
    1,
  );
  assert.equal(
    registrations.filter((result) => result.status === "rejected").length,
    1,
  );
});

void test("A-04/T-10: lifecycle boundary jobs reject early/stale runs and never resurrect withdrawn content", async (context) => {
  let now = Date.parse("2026-11-06T12:00:00Z");
  context.mock.method(Date, "now", () => now);
  const t = await setup();
  const { author, reviewer, admin } = await approvedSource(t);
  await author.client.mutation(api.cms.createDraft, {
    slug: "scheduled-pathway",
    payload: {
      table: "pathways",
      data: { name: "Draft program", about: "[Pending content]" },
    },
  });
  await author.client.mutation(api.cms.submitForReview, {
    table: "pathways",
    slug: "scheduled-pathway",
  });
  await reviewer.client.mutation(api.cms.approve, {
    table: "pathways",
    slug: "scheduled-pathway",
  });
  const publishAt = now + 60_000;
  const unpublishAt = now + 120_000;
  await t.run(async (ctx) => {
    const row = await ctx.db
      .query("pathways")
      .withIndex("by_slug", (q) => q.eq("slug", "scheduled-pathway"))
      .unique();
    await ctx.db.patch(row!._id, { publishAt, unpublishAt });
  });
  const publication = {
    table: "pathways" as const,
    slug: "scheduled-pathway",
    action: "publish" as const,
    boundary: publishAt,
  };
  await t.mutation(internal.cms.applySchedule, publication);
  assert.equal(
    (
      await author.client.query(api.cms.content, {
        table: "pathways",
        slug: "scheduled-pathway",
      })
    ).status,
    "approved",
  );
  now = publishAt;
  await t.mutation(internal.cms.applySchedule, publication);
  assert.equal(
    (await t.query(api.sangha.pathways, {})).some(
      (row) => row.id === "scheduled-pathway",
    ),
    true,
  );
  now = unpublishAt;
  assert.equal(
    (await t.query(api.sangha.pathways, {})).some(
      (row) => row.id === "scheduled-pathway",
    ),
    false,
  );
  await t.mutation(internal.cms.applySchedule, {
    ...publication,
    action: "archive",
    boundary: unpublishAt,
  });
  await admin.client.mutation(api.cms.archive, {
    table: "pathways",
    slug: "scheduled-pathway",
  });
  await t.mutation(internal.cms.applySchedule, publication);
  assert.equal(
    (
      await author.client.query(api.cms.content, {
        table: "pathways",
        slug: "scheduled-pathway",
      })
    ).status,
    "archived",
  );
});

void test("A-07: assigned hub heads may edit only their own hub and cannot reassign ownership", async () => {
  const t = await setup();
  const owner = await account(t, "head");
  const other = await account(t, "other-head");
  const admin = await staff(t, "admin", ["admin"]);
  const data = {
    name: "Hub",
    tagline: "[Tagline]",
    photo: "adhyaya" as const,
    about: "[About]",
    headId: owner.id,
  };
  await admin.client.mutation(api.cms.createDraft, {
    slug: "owned-hub",
    payload: { table: "vibhagas", data },
  });
  await owner.client.mutation(api.cms.updateDraft, {
    slug: "owned-hub",
    payload: {
      table: "vibhagas",
      data: { ...data, about: "[Reviewed by head]" },
    },
  });
  await assert.rejects(
    other.client.mutation(api.cms.updateDraft, {
      slug: "owned-hub",
      payload: { table: "vibhagas", data },
    }),
    /head/,
  );
  await assert.rejects(
    owner.client.mutation(api.cms.updateDraft, {
      slug: "owned-hub",
      payload: { table: "vibhagas", data: { ...data, headId: other.id } },
    }),
    /head/,
  );
  await assert.rejects(
    owner.client.mutation(api.cms.createDraft, {
      slug: "self-appointed",
      payload: { table: "vibhagas", data },
    }),
    /admin/,
  );
});

void test("T-02: correcting an adult profile to a minor purges previously stored personal activity", async () => {
  const t = await setup();
  const { client, id } = await account(t, "age-correction");
  await client.mutation(api.profiles.updateProfile, {
    patch: { displayName: "Erase me" },
  });
  await client.mutation(api.profiles.setNotificationPref, {
    key: "dailyVakyam",
    value: true,
  });
  await client.mutation(api.wisdom.toggleSaved, { id: "vk-001", saved: true });
  await client.mutation(api.profiles.updateProfile, {
    patch: { ageBand: "13-17", displayName: "Discard me" },
  });
  assert.equal(
    (await client.query(api.profiles.me, {}))?.guardianConsent,
    "pending",
  );
  assert.deepEqual(await client.query(api.wisdom.saved, {}), []);
  const prefs = await t.run(async (ctx) =>
    ctx.db
      .query("notificationPrefs")
      .withIndex("by_user", (q) => q.eq("userId", id))
      .collect(),
  );
  assert.equal(prefs.length, 0);
});

void test("W-14: search includes published BORI episodes and excludes drafts and withdrawn seasons", async () => {
  const t = await setup();
  const result = await t.query(api.wisdom.search, { text: "devavrata" });
  assert.ok(result.episodes.some(e => /Devavrata/.test(e.title)));
  assert.deepEqual(await t.query(api.wisdom.search, { text: " " }), { vakyams: [], episodes: [] });
  await t.run(async ctx => {
    const season = await ctx.db.query("seasons").withIndex("by_slug", q => q.eq("slug", "adi")).unique();
    assert.ok(season);
    await ctx.db.patch(season._id, { status: "archived" });
  });
  assert.equal((await t.query(api.wisdom.search, { text: "devavrata" })).episodes.length, 0);
});

void test("W-08: reading position starts at zero, is private and never regresses", async () => {
  const t = await setup();
  const { client } = await account(t, "reader-position");
  const other = await account(t, "other-reader-position");
  assert.equal(await client.query(api.itihasa.readingPosition, { episodeId: "adi-e3" }), 0);
  await client.mutation(api.itihasa.saveReadingPosition, { episodeId: "adi-e3", progress: 0.65 });
  await client.mutation(api.itihasa.saveReadingPosition, { episodeId: "adi-e3", progress: 0.2 });
  assert.equal(await client.query(api.itihasa.readingPosition, { episodeId: "adi-e3" }), 0.65);
  assert.equal(await other.client.query(api.itihasa.readingPosition, { episodeId: "adi-e3" }), 0);
  assert.equal(await t.query(api.itihasa.readingPosition, { episodeId: "adi-e3" }), 0);
});

void test("P-04: consent requests keep minimal details, retry once, prohibit age bypass, and require trusted verification", async () => {
  const t = await setup();
  const { client, id } = await account(t, "consent-request", "13-17");
  const request = { ageBand: "13-17" as const, guardianPhone: "+919876543210" };
  await client.mutation(api.profiles.requestGuardianConsent, request);
  await client.mutation(api.profiles.requestGuardianConsent, request);
  const rows = await t.run(async ctx => ctx.db.query("guardianConsentRequests").collect());
  assert.equal(rows.length, 1);
  assert.equal(rows[0].guardianPhone, request.guardianPhone);
  assert.equal((await client.query(api.profiles.me, {}))?.displayName, "");
  await assert.rejects(client.mutation(api.profiles.updateProfile, { patch: { ageBand: "25-44", displayName: "Bypass" } }), /correct/);
  await assert.rejects(client.mutation(api.sadhana.getPracticeAudioUrl, { id: "intro-samatha" }), /consent/);
  await assert.rejects(client.mutation(api.profiles.verifyGuardianConsent, { userId: id, consentVersion: "v1", evidenceRef: "self" }), /consent/);
  await t.mutation(internal.profiles.recordGuardianConsent, { userId: id, consentVersion: "v1", evidenceRef: "verified:guardian:1" });
  await client.mutation(api.profiles.updateProfile, { patch: { displayName: "[Consented name]" } });
  assert.equal((await client.query(api.profiles.me, {}))?.guardianConsent, "granted");
  assert.equal((await t.run(async ctx => ctx.db.query("guardianConsentRequests").collect())).length, 0);
});

void test("T-09: revisions and approved rollback retain public content and original author until publication", async () => {
  const t = await setup();
  const { author, reviewer, admin, sourceId } = await approvedSource(t);
  const ref = { table: "vakyams" as const, slug: "revision-retention" };
  const data = { text: "[Original teaching]", meaning: "[Meaning]", theme: "conduct" as const, verbatim: false, attribution: "[Archive]", sourceId, publishDate: dayKey(Date.now()) };
  await author.client.mutation(api.cms.createDraft, { slug: ref.slug, payload: { table: ref.table, data } });
  await author.client.mutation(api.cms.submitForReview, ref);
  const originalVersion = await reviewer.client.mutation(api.cms.approve, ref);
  await admin.client.mutation(api.cms.publish, ref);
  await admin.client.mutation(api.cms.createRevision, ref);
  await admin.client.mutation(api.cms.updateDraft, { slug: ref.slug, payload: { table: ref.table, data: { ...data, text: "[Revised teaching]" } } });
  assert.equal((await t.query(api.wisdom.byId, { id: ref.slug }))?.text, data.text);
  await admin.client.mutation(api.cms.submitForReview, ref);
  await assert.rejects(admin.client.mutation(api.cms.approve, ref), /own work/);
  await reviewer.client.mutation(api.cms.approve, ref);
  assert.equal((await t.query(api.wisdom.byId, { id: ref.slug }))?.text, data.text);
  await admin.client.mutation(api.cms.publish, ref);
  assert.equal((await t.query(api.wisdom.byId, { id: ref.slug }))?.text, "[Revised teaching]");
  const live = await t.run(async ctx => ctx.db.query("vakyams").withIndex("by_slug", q => q.eq("slug", ref.slug)).unique());
  assert.equal(live?.authorId, author.id);
  await admin.client.mutation(api.cms.restoreApprovedVersion, { versionId: originalVersion });
  assert.equal((await t.query(api.wisdom.byId, { id: ref.slug }))?.text, "[Revised teaching]");
  await admin.client.mutation(api.cms.publish, ref);
  assert.equal((await t.query(api.wisdom.byId, { id: ref.slug }))?.text, data.text);
});

void test("daily clock refreshes at IST midnight and event cutoff hides past events", async context => {
  let now = Date.parse("2026-11-06T18:29:59Z");
  context.mock.method(Date, "now", () => now);
  const t = await setup();
  await t.run(async ctx => {
    const source = await ctx.db.query("sources").first();
    assert.ok(source);
    await ctx.db.insert("vakyams", { slug: "midnight-card", status: "published", demo: true, text: "[Tomorrow]", meaning: "[Meaning]", theme: "conduct", verbatim: false, attribution: "[Archive]", sourceId: source._id, publishDate: "2026-11-07" });
    const event = await ctx.db.query("events").first();
    assert.ok(event);
    await ctx.db.patch(event._id, { startsAt: now + 1000 });
  });
  assert.notEqual((await t.query(api.wisdom.today, {}))?.id, "midnight-card");
  const count = (await t.query(api.sangha.events, {})).length;
  now += 1000;
  await t.mutation(internal.clock.tick, {});
  assert.equal((await t.query(api.wisdom.today, {}))?.id, "midnight-card");
  assert.equal((await t.query(api.sangha.events, {})).length, count - 1);
});

void test('v12: unspecified age is stored without requiring guardian consent', async () => {
  const t = await setup();
  const { client } = await account(t, 'unspecified-age', 'unspecified');
  await client.mutation(api.profiles.updateProfile, { patch: { displayName: 'Arjun', ageBand: 'unspecified' } });
  const profile = await client.query(api.profiles.me, {});
  assert.equal(profile?.ageBand, 'unspecified');
  assert.equal(profile?.displayName, 'Arjun');
  assert.equal(profile?.guardianConsent, 'notRequired');
});

void test("v12: sitting progress survives calendar gaps and reports its last completion", async () => {
  const t = await setup();
  const { client } = await practitioner(t, "unhurried-sitter");
  const id = await client.mutation(api.mandala.start, { practiceId: "intro-samatha", rulesAccepted: true });
  const empty = await client.query(api.mandala.active, {});
  assert.equal(empty?.sittingsDone, 0);
  assert.equal(empty?.lastSittingAt, null);
  // Move the start outside the old 40-day cutoff without changing the test clock.
  await t.run(async ctx => { await ctx.db.patch(id, { startDay: "2020-01-01" }); });
  const completed = await client.mutation(api.mandala.completeToday, { mandalaId: id });
  await client.mutation(api.mandala.completeToday, { mandalaId: id });
  const progress = await client.query(api.mandala.active, {});
  assert.equal(progress?.sittingsDone, 1);
  assert.equal(progress?.lastSittingAt, new Date(completed.createdAt).toISOString());
  assert.equal(progress?.todayComplete, true);
  assert.equal(await client.mutation(api.mandala.start, { practiceId: "intro-samatha", rulesAccepted: true }), id);
});

void test("v12: the fortieth sitting completes a Mandala without permitting a forty-first", async context => {
  let now = Date.parse("2026-11-07T06:00:00Z");
  context.mock.method(Date, "now", () => now);
  const t = await setup();
  const { client, id: userId } = await practitioner(t, "forty-sitter");
  const id = await client.mutation(api.mandala.start, { practiceId: "intro-samatha", rulesAccepted: true });
  await t.run(async ctx => {
    await ctx.db.patch(id, { startDay: "2020-01-01" });
    for (let i = 0; i < 39; i++) {
      const createdAt = Date.now() - (i + 1) * 86400000;
      await ctx.db.insert("mandalaCompletions", { mandalaId: id, userId, day: dayKey(createdAt), createdAt });
    }
  });
  assert.equal((await client.query(api.mandala.active, {}))?.sittingsDone, 39);
  const fortieth = await client.mutation(api.mandala.completeToday, { mandalaId: id });
  assert.equal((await t.run(ctx => ctx.db.get(id)))?.status, "completed");
  assert.equal((await client.query(api.mandala.active, {}))?.sittingsDone, 40);
  assert.deepEqual(await client.mutation(api.mandala.completeToday, {}), fortieth);
  const nextId = await client.mutation(api.mandala.start, { practiceId: "intro-samatha", rulesAccepted: true });
  await assert.rejects(client.mutation(api.mandala.completeToday, { mandalaId: nextId }), /one sitting/);
  now += 86400000;
  await t.mutation(internal.clock.tick, {});
  await assert.rejects(client.mutation(api.mandala.completeToday, { mandalaId: id }), /remaining/);
  await client.mutation(api.mandala.completeToday, { mandalaId: nextId });
  assert.equal((await client.query(api.mandala.active, {}))?.sittingsDone, 1);
});

void test('v14: daily Yakṣa follows the delivered day cycle and persists one answer per account/IST day', async () => {
  const t = await setup();
  const expected = riddleForDay(fixtures.yakshaQuestions, fixtures.CONTENT_DAY_ONE, dayKey(Date.now()))!;
  const wrong = expected.distractors[0];
  const today = await t.query(api.v14.todayYaksha, {});
  assert.equal(today?.question.question, expected.question);
  assert.equal(today?.question.approved, true);
  assert.deepEqual(today?.question.options, expected.options);
  assert.equal(today?.question.dayKey, dayKey(Date.now()));
  await assert.rejects(t.mutation(api.v14.answerYaksha, { choice: expected.answer }), /Sign in/);
  const { client } = await account(t, 'yaksha-reader');
  await assert.rejects(client.mutation(api.v14.answerYaksha, { choice: 'Invalid choice' }), /Choose/);
  await client.mutation(api.v14.answerYaksha, { choice: wrong });
  await client.mutation(api.v14.answerYaksha, { choice: expected.answer });
  assert.deepEqual((await client.query(api.v14.todayYaksha, {}))?.state, { questionId: expected.id, choice: wrong, revealed: true, correct: false });
  const second = await account(t, 'yaksha-show-me');
  await second.client.mutation(api.v14.answerYaksha, { choice: null });
  assert.equal((await second.client.query(api.v14.todayYaksha, {}))?.state.correct, null);
  assert.equal((await t.query(api.v14.todayYaksha, {}))?.state.revealed, false);
});

void test('v14: Gunometer is consent-gated, server scored, latest-only and erased with the account', async () => {
  const t = await setup();
  const { coreQuestions } = await import('../../src/features/gunometer/lib/questions');
  const { gunaResultFromAnswers } = await import('../../src/data/v14');
  const result = gunaResultFromAnswers(Object.fromEntries(coreQuestions.map(q => [q.id, 3])), 1);
  await assert.rejects(t.mutation(api.v14.saveGunaResult, { result }), /Sign in/);
  const { client, id } = await account(t, 'guna-reader');
  assert.equal(await client.query(api.v14.gunaPrompt, {}), 'unseen');
  await client.mutation(api.v14.setGunaPrompt, { state: 'later' });
  assert.equal(await client.query(api.v14.gunaPrompt, {}), 'later');
  await client.mutation(api.v14.saveGunaResult, { result: { ...result, scores: { sattva: 999, rajas: 0, tamas: 0 } } });
  assert.deepEqual((await client.query(api.v14.gunaResult, {}))?.scores, result.scores);
  assert.equal(await client.query(api.v14.gunaPrompt, {}), 'done');
  const replacement = gunaResultFromAnswers(Object.fromEntries(coreQuestions.map(q => [q.id, q.reverseScored ? 1 : 5])), 2);
  await client.mutation(api.v14.saveGunaResult, { result: replacement });
  assert.deepEqual((await client.query(api.v14.gunaResult, {}))?.answers, replacement.answers);
  await assert.rejects(client.mutation(api.v14.saveGunaResult, { result: { ...result, answers: { Q01: 6 } } }), /Answer all/);
  assert.equal(await t.query(api.v14.gunaResult, {}), null);
  await t.mutation(internal.v14.setPracticeUnlock, { userId: id, unlocked: true });
  await t.mutation(internal.v14.setSeriesAccess, { userId: id, seriesId: 'iks', access: true });
  await client.mutation(api.v14.answerYaksha, { choice: null });
  const exported = await client.query(api.profiles.requestDataExport, {});
  assert.match(exported.json, /gunaResult/);
  await client.mutation(api.profiles.deleteAccount, {});
  await t.run(async ctx => { for (const table of ['profiles', 'practiceUnlocks', 'seriesAccess', 'yakshaAnswers'] as const) assert.equal((await ctx.db.query(table).collect()).length, 0); });
});

void test('v14: exactly two practices and attendance/access flags are private and independent', async () => {
  const t = await setup(); const { client, id } = await account(t, 'attendee');
  const list = await client.query(api.sadhana.practices, {});
  assert.deepEqual(list.map(p => p.title), ['Samatha Meditation', 'Dhyanbhaari']);
  assert.equal(list[1].locked, true);
  assert.deepEqual(await client.query(api.v14.practiceUnlocks, {}), { dhyanbhaari: false });
  await t.mutation(internal.v14.setPracticeUnlock, { userId: id, unlocked: true });
  assert.equal((await client.query(api.sadhana.practice, { id: 'dhyanbhaari' }))?.locked, false);
  assert.equal((await t.query(api.sadhana.practice, { id: 'dhyanbhaari' }))?.locked, true);
  assert.equal(await client.query(api.v14.seriesAccess, { seriesId: 'iks' }), false);
  await t.mutation(internal.v14.setSeriesAccess, { userId: id, seriesId: 'iks', access: true });
  assert.equal(await client.query(api.v14.seriesAccess, { seriesId: 'iks' }), true);
  assert.equal(await t.query(api.v14.seriesAccess, { seriesId: 'iks' }), false);
  await t.mutation(internal.v14.setPracticeUnlock, { userId: id, unlocked: false });
  await assert.rejects(client.mutation(api.sadhana.getPracticeAudioUrl, { id: 'dhyanbhaari' }), /approved by Mahagathe/);
  assert.equal((await client.query(api.profiles.notificationPrefs, {}))?.registeredEvents, true);
});

void test('v14: series links, featured programs, seva mapping and grouped catalogue mirror fixtures', async () => {
  const t = await setup();
  const all = await t.query(api.v14.series, {});
  assert.deepEqual(all.map(s => s.id), fixtures.series.map(s => s.id));
  assert.deepEqual((await t.query(api.v14.seriesById, { id: 'mahabharata' }))?.parts[0].episodeIds, fixtures.episodes.filter(e => e.seasonId === 'adi').map(e => e.id));
  assert.deepEqual((await t.query(api.v14.seriesById, { id: 'mahabharata' }))?.parts.flatMap(p => p.episodeIds ?? []), fixtures.episodes.map(e => e.id));
  assert.equal((await t.query(api.v14.seriesById, { id: 'iks' }))?.status, 'upcoming');
  assert.equal(await t.query(api.v14.seriesById, { id: 'missing' }), null);
  const programs = await t.query(api.sangha.pathways, {});
  assert.equal(programs[0].name, 'Yuva Chetana'); assert.equal(programs[0].ageRange, '13–24'); assert.equal(programs[0].tagline, 'Gen Z guides');
  assert.ok((await t.query(api.sangha.vibhagas, {})).every(v => v.vibhaga === '[Vibhāga, to confirm]'));
  const groups = await t.query(api.wisdom.catalogue, { theme: 'work' });
  assert.ok(groups.flatMap(g => g.vakyams).every(v => v.theme === 'work'));
  if (!process.env.EMBEDDINGS_API_KEY) assert.deepEqual(await t.action(api.embeddings.search, { text: 'work' }), await t.query(api.wisdom.search, { text: 'work' }));
});

void test('content delivery: seed replaces the old sample sayings in demo rows, and no fixture keeps them', async () => {
  const samples = ['Steadiness in practice gives clarity in life.', 'Do your work as an offering, and the work itself becomes your teacher.', 'A home is held together by patience more than by walls.', 'Speak the truth, walk in dharma.'];
  assert.ok(fixtures.vakyams.every(v => !samples.includes(v.text)));
  const t = await setup();
  await t.run(async ctx => {
    const row = await ctx.db.query('vakyams').withIndex('by_slug', q => q.eq('slug', 'vk-001')).unique();
    await ctx.db.patch(row!._id, { text: samples[0], publishDate: '2026-11-07' });
  });
  await t.mutation(internal.seed.run, {});
  const row = await t.query(api.wisdom.byId, { id: 'vk-001' });
  assert.equal(row?.text, fixtures.vakyams[0].text);
  assert.equal(row?.date, fixtures.vakyams[0].date);
});

void test('content delivery: unreleased Vākyams stay hidden, episodes run on across parvas, every delivered riddle runs for alpha with its review note', async () => {
  const t = await setup();
  const today = dayKey(Date.now());
  const shown = (await t.query(api.wisdom.catalogue, {})).flatMap(g => g.vakyams);
  assert.ok(shown.every(v => v.date <= today));
  assert.equal(shown.length, fixtures.vakyams.filter(v => v.date <= today).length);
  const lastAdi = fixtures.episodes.filter(e => e.seasonId === 'adi').at(-1)!;
  assert.equal((await t.query(api.itihasa.episode, { id: lastAdi.id }))?.nextEpisodeId, 'sabha-e1');
  assert.equal(lastAdi.nextEpisodeId, 'sabha-e1');
  // Alpha: every delivered riddle runs, and DR-017 carries its revise-before-publication note for reviewers.
  const dr017 = fixtures.yakshaQuestions.find(q => q.id === 'dr-017');
  assert.equal(dr017?.approved, true);
  assert.match(dr017?.reviewStatus ?? '', /Revise distractor/);
});

void test('release 1 feedback: Explorers read episodes 1–3 only, episodes link both ways, and a finished episode resumes at the next', async () => {
  const t = await setup();
  // ACC-05 / ACC-06 / MHB-10: no account, no text past episode 3, also through the season list.
  const third = await t.query(api.itihasa.episode, { id: 'adi-e3' });
  assert.ok(third && !third.locked && third.paragraphs.length > 1);
  const fourth = await t.query(api.itihasa.episode, { id: 'adi-e4' });
  assert.equal(fourth?.locked, true);
  assert.deepEqual(fourth?.paragraphs, []);
  assert.equal(fourth?.reflection, '');
  const season = await t.query(api.itihasa.seasonEpisodes, { seasonId: 'adi' });
  assert.ok(season.filter(e => e.number > 3).every(e => e.locked && e.paragraphs.length === 0));
  assert.equal((await t.query(api.itihasa.episode, { id: 'sabha-e1' }))?.locked, true);
  const { client } = await account(t, 'reader-r1');
  const opened = await client.query(api.itihasa.episode, { id: 'adi-e4' });
  assert.ok(opened && !opened.locked && opened.paragraphs.length > 1);
  // MHB-03: previous runs back across parvas; the first episode has none.
  assert.equal(third?.previousEpisodeId, 'adi-e2');
  assert.equal((await t.query(api.itihasa.episode, { id: 'adi-e1' }))?.previousEpisodeId, null);
  const lastAdi = fixtures.episodes.filter(e => e.seasonId === 'adi').at(-1)!;
  assert.equal((await client.query(api.itihasa.episode, { id: 'sabha-e1' }))?.previousEpisodeId, lastAdi.id);
  // MHB-06 / D07: reading two episodes to the end resumes at the third, not back at the first.
  await client.mutation(api.itihasa.saveReadingPosition, { episodeId: 'adi-e1', progress: 1 });
  await client.mutation(api.itihasa.saveReadingPosition, { episodeId: 'adi-e2', progress: 1 });
  const resume = await client.query(api.itihasa.continueReading, {});
  assert.equal(resume?.episode.id, 'adi-e3');
  assert.equal(resume?.progress, 0);
});

void test("round 2: registration never unlocks practice; only practice approvers do, with an audit trail", async () => {
  const t = await setup();
  const { client, id } = await account(t, "bandhu");
  const { client: other } = await account(t, "someone-else");
  const { client: approver, id: approverId } = await staff(t, "approver", ["practiceApprover"]);
  const { client: editor } = await staff(t, "editor-only", ["editor"]);
  const form = { name: "  Asha  ", phone: "+91 98450 12345", city: "Bengaluru" };
  // R2-REG-02: the server rejects invalid and whitespace-only fields even when the app is bypassed.
  await assert.rejects(client.mutation(api.meditation.register, { practice: "samatha", form: { ...form, name: "   " } }), /name/);
  await assert.rejects(client.mutation(api.meditation.register, { practice: "samatha", form: { ...form, phone: "12" } }), /phone/);
  await assert.rejects(client.mutation(api.meditation.register, { practice: "samatha", form: { ...form, email: "not-an-email" } }), /email/);
  await assert.rejects(t.mutation(api.meditation.register, { practice: "samatha", form }), /Sign in/);
  assert.equal(await client.mutation(api.meditation.register, { practice: "samatha", form }), "registered");
  // A second submission is not a second registration.
  assert.equal(await client.mutation(api.meditation.register, { practice: "samatha", form }), "registered");
  const rows = await t.run(ctx => ctx.db.query("meditationAccess").collect());
  assert.equal(rows.length, 1); assert.equal(rows[0].name, "Asha"); assert.equal(rows[0].phone, "+919845012345");
  // R2-MED-01: registered, attendance pending and awaiting approval all stay locked.
  for (const status of ["registered", "attendancePending", "awaitingApproval"] as const) {
    if (status !== "registered") await approver.mutation(api.meditation.setAccess, { userId: id, practice: "samatha", status });
    assert.equal((await client.query(api.meditation.myAccess, {})).samatha, status);
    assert.equal((await client.query(api.sadhana.practice, { id: "intro-samatha" }))?.locked, true);
    await assert.rejects(client.mutation(api.sadhana.getPracticeAudioUrl, { id: "intro-samatha" }), /approved by Mahagathe/);
    await assert.rejects(client.mutation(api.mandala.start, { practiceId: "intro-samatha", rulesAccepted: true }), /approved by Mahagathe/);
  }
  // R2-MED-02: only authorised staff approve; Bandhus and editors cannot.
  await assert.rejects(client.mutation(api.meditation.setAccess, { userId: id, practice: "samatha", status: "approved" }), /role/);
  await assert.rejects(editor.mutation(api.meditation.setAccess, { userId: id, practice: "samatha", status: "approved" }), /role/);
  await assert.rejects(client.query(api.meditation.registrations, { practice: "samatha" }), /role/);
  assert.equal((await approver.query(api.meditation.registrations, { practice: "samatha" })).length, 1);
  await approver.mutation(api.meditation.setAccess, { userId: id, practice: "samatha", status: "approved", note: "Attended 14 Dec" });
  assert.equal((await client.query(api.sadhana.practice, { id: "intro-samatha" }))?.locked, false);
  assert.ok(await client.mutation(api.mandala.start, { practiceId: "intro-samatha", rulesAccepted: true }));
  assert.equal((await other.query(api.sadhana.practice, { id: "intro-samatha" }))?.locked, true);
  const audit = await t.run(ctx => ctx.db.query("meditationAccessAudit").collect());
  assert.deepEqual(audit.map(a => [a.from, a.to]), [["registered", "attendancePending"], ["attendancePending", "awaitingApproval"], ["awaitingApproval", "approved"]]);
  assert.ok(audit.every(a => a.actorId === approverId));
  const approved = await t.run(ctx => ctx.db.query("meditationAccess").first());
  assert.equal(approved?.decidedBy, approverId); assert.ok(approved?.decidedAt);
  // R2-MED-03: Samatha approval does not grant Dhyanbhaari, and registering needs a completed Mandala.
  const access = await client.query(api.meditation.myAccess, {});
  assert.equal(access.dhyanbhaari, "none"); assert.equal(access.dhyanbhaariEligible, false);
  assert.equal((await client.query(api.sadhana.practice, { id: "dhyanbhaari" }))?.locked, true);
  await assert.rejects(client.mutation(api.meditation.register, { practice: "dhyanbhaari", form }), /Complete the Samatha Mandala/);
  await t.run(async ctx => { const m = await ctx.db.query("mandalas").first(); await ctx.db.patch(m!._id, { status: "completed" }); });
  assert.equal(await client.mutation(api.meditation.register, { practice: "dhyanbhaari", form }), "registered");
  assert.equal((await client.query(api.sadhana.practice, { id: "dhyanbhaari" }))?.locked, true);
  await approver.mutation(api.meditation.setAccess, { userId: id, practice: "dhyanbhaari", status: "approved" });
  assert.equal((await client.query(api.sadhana.practice, { id: "dhyanbhaari" }))?.locked, false);
});

void test("round 2: reflection notes are private to each Bandhu and blank notes never block reading", async () => {
  const t = await setup();
  const episodeId = fixtures.episodes[0].id;
  const { client: a } = await account(t, "reader-a");
  const { client: b } = await account(t, "reader-b");
  await assert.rejects(t.mutation(api.itihasa.saveReflectionNote, { episodeId, text: "Guest note" }), /Sign in/);
  assert.equal(await t.query(api.itihasa.reflectionNote, { episodeId }), null);
  assert.equal(await a.query(api.itihasa.reflectionNote, { episodeId }), null);
  await a.mutation(api.itihasa.saveReflectionNote, { episodeId, text: "  Patience before speech.  " });
  assert.equal((await a.query(api.itihasa.reflectionNote, { episodeId }))?.text, "Patience before speech.");
  assert.equal(await b.query(api.itihasa.reflectionNote, { episodeId }), null);
  await b.mutation(api.itihasa.saveReflectionNote, { episodeId, text: "B's own thought" });
  assert.equal((await a.query(api.itihasa.reflectionNote, { episodeId }))?.text, "Patience before speech.");
  await a.mutation(api.itihasa.saveReflectionNote, { episodeId, text: "   " });
  assert.equal(await a.query(api.itihasa.reflectionNote, { episodeId }), null);
  assert.equal((await b.query(api.itihasa.reflectionNote, { episodeId }))?.text, "B's own thought");
  assert.ok(await a.query(api.itihasa.episode, { id: episodeId }));
});

void test("round 2: every registration carries its form tag, and Sangha forms are validated on the server", async () => {
  const t = await setup();
  const { client } = await account(t, "tagged");
  await client.mutation(api.meditation.register, { practice: "samatha", form: { name: "Asha", phone: "9845012345", city: "Pune" } });
  assert.equal((await t.run(ctx => ctx.db.query("meditationAccess").first()))?.tag, "samatha-meditation");
  const form = { fullName: "Asha", age: 30, mobile: "9845012345", city: "Pune" };
  await assert.rejects(client.mutation(api.sangha.submitForm, { tag: "sangha-programme", programmeId: "yuva", form: { ...form, city: "  " }, consent: true }), /city/);
  await assert.rejects(client.mutation(api.sangha.submitForm, { tag: "sangha-programme", programmeId: "yuva", form, consent: false }), /Consent/);
  await assert.rejects(client.mutation(api.sangha.submitForm, { tag: "sangha-programme", programmeId: "yuva", form: { ...form, age: 15 }, consent: true }), /guardian/);
  await assert.rejects(t.mutation(api.sangha.submitForm, { tag: "sangha-community", form, consent: true }), /Sign in/);
  const first = await client.mutation(api.sangha.submitForm, { tag: "sangha-programme", programmeId: "yuva", form, consent: true });
  assert.equal(await client.mutation(api.sangha.submitForm, { tag: "sangha-programme", programmeId: "yuva", form, consent: true }), first);
  await client.mutation(api.sangha.submitForm, { tag: "sangha-community", form, consent: true });
  const rows = await t.run(ctx => ctx.db.query("sanghaForms").collect());
  assert.deepEqual(rows.map(r => [r.tag, r.programmeId ?? null]).sort(), [["sangha-community", null], ["sangha-programme", "yuva"]]);
});

test("the production seed adds the content and the eight Seva programmes in order, but no sample gatherings", async () => {
  const t = convexTest(schema, modules);
  await t.mutation(internal.seed.run, { production: true });
  const events = await t.run(ctx => ctx.db.query("events").collect());
  assert.equal(events.length, 0);
  const programmes = await t.query(api.sangha.vibhagas, {});
  assert.deepEqual(programmes.map(p => p.name), fixtures.vibhagas.map(p => p.name));
  const { purposes } = await t.query(api.dana.purposes, {});
  assert.deepEqual(purposes.map(p => p.name), fixtures.donationPurposes.map(p => p.name));
  assert.ok((await t.run(ctx => ctx.db.query("vakyams").collect())).length >= 40);
});

const who = (subject: string) => ({ subject, issuer: "https://clerk.test", tokenIdentifier: `https://clerk.test|${subject}`, givenName: "Asha", name: "Asha Rao", email: "asha.rao@example.com" });

test("name from sign-in: an adult gets the sign-in given name and a masked email", async () => {
    const t = await setup();
    const client = t.withIdentity(who("adult"));
    await client.mutation(api.profiles.upsertFromIdentity, { ageBand: "25-44" });
    const me = await client.query(api.profiles.me, {});
    assert.equal(me?.displayName, "Asha");
    assert.ok(me?.emailMasked);
    assert.ok(!me?.emailMasked?.includes("asha.rao@"));
  });

test("name from sign-in: a name the person typed is kept", async () => {
    const t = await setup();
    const client = t.withIdentity(who("typed"));
    await client.mutation(api.profiles.upsertFromIdentity, { ageBand: "25-44" });
    await client.mutation(api.profiles.updateProfile, { patch: { displayName: "Ashu" } });
    await client.mutation(api.profiles.upsertFromIdentity, {});
    assert.equal((await client.query(api.profiles.me, {}))?.displayName, "Ashu");
  });

test("name from sign-in: nothing is copied before the age band is known, or for a minor without consent", async () => {
    const t = await setup();
    const unknown = t.withIdentity(who("unknown"));
    await unknown.mutation(api.profiles.upsertFromIdentity, {});
    const minor = t.withIdentity(who("minor"));
    await minor.mutation(api.profiles.upsertFromIdentity, { ageBand: "13-17" });
    await t.run(async ctx => {
      for (const p of await ctx.db.query("profiles").collect()) assert.equal(p.displayName, undefined);
      for (const u of await ctx.db.query("users").collect()) assert.equal(u.emailMasked, undefined);
    });
  });

test("phone: an adult saves a mobile; it is masked for display and required again after a minor band", async () => {
  const t = await setup();
  const { client } = await account(t, "phone-adult");
  assert.equal((await client.query(api.profiles.me, {}))?.hasPhone, false);
  await assert.rejects(client.mutation(api.profiles.setPhone, { phone: "12345" }));
  await assert.rejects(client.mutation(api.profiles.setPhone, { phone: "5123456789" }));
  await client.mutation(api.profiles.setPhone, { phone: "98765 43210" });
  const me = await client.query(api.profiles.me, {});
  assert.equal(me?.hasPhone, true);
  assert.equal(me?.phoneMasked, "+91 ••••• ••210");
  assert.equal(me?.phone, "+919876543210", "the owner gets their own mobile back, to fill in forms");
  await t.run(async ctx => { const p = (await ctx.db.query("profiles").collect()).find(row => row.phone); assert.equal(p?.phone, "+919876543210"); });
});

test("phone: a minor without guardian consent cannot save a mobile", async () => {
  const t = await setup();
  const { client } = await account(t, "phone-minor", "13-17");
  await assert.rejects(client.mutation(api.profiles.setPhone, { phone: "9876543210" }));
});

test("photo: a real Google photo is kept, Clerk's generated default is not", async () => {
  const t = await setup();
  const base = { issuer: "https://clerk.test", givenName: "Asha", email: "asha@example.com" };
  const real = t.withIdentity({ ...base, subject: "photo-real", tokenIdentifier: "https://clerk.test|photo-real", pictureUrl: "https://lh3.googleusercontent.com/a/abc=s96-c" });
  await real.mutation(api.profiles.upsertFromIdentity, { ageBand: "25-44" });
  assert.equal((await real.query(api.profiles.me, {}))?.photoUrl, "https://lh3.googleusercontent.com/a/abc=s96-c");
  const token = Buffer.from(JSON.stringify({ type: "default", iss: "x" })).toString("base64url");
  const generated = t.withIdentity({ ...base, subject: "photo-default", tokenIdentifier: "https://clerk.test|photo-default", pictureUrl: `https://img.clerk.com/${token}` });
  await generated.mutation(api.profiles.upsertFromIdentity, { ageBand: "25-44" });
  assert.equal((await generated.query(api.profiles.me, {}))?.photoUrl, undefined);
});

test("saved: Vākyams and episodes are kept on the account, per person, and removed on request", async () => {
  const t = await setup();
  const a = (await account(t, "saver-a")).client; const b = (await account(t, "saver-b")).client;
  assert.deepEqual(await t.query(api.wisdom.savedItems, {}), []);
  await assert.rejects(t.mutation(api.wisdom.setSaved, { kind: "vakyam", id: "vk-001", saved: true }));
  await a.mutation(api.wisdom.setSaved, { kind: "vakyam", id: "vk-001", saved: true });
  await a.mutation(api.wisdom.setSaved, { kind: "vakyam", id: "vk-001", saved: true });
  await a.mutation(api.wisdom.setSaved, { kind: "episode", id: "ep-1", saved: true });
  assert.deepEqual((await a.query(api.wisdom.savedItems, {})).map(r => `${r.kind}:${r.id}`).sort(), ["episode:ep-1", "vakyam:vk-001"]);
  assert.deepEqual(await b.query(api.wisdom.savedItems, {}), []);
  await a.mutation(api.wisdom.setSaved, { kind: "vakyam", id: "vk-001", saved: false });
  assert.deepEqual((await a.query(api.wisdom.savedItems, {})).map(r => r.id), ["ep-1"]);
});

test("forms: earlier registrations come back after a restart, so they are not offered again", async () => {
  const t = await setup();
  const { client } = await account(t, "registered");
  assert.deepEqual(await client.query(api.sangha.myForms, {}), { programmeIds: [], community: false });
  const form = { fullName: "Asha", age: 30, mobile: "9845012345", city: "Pune" };
  await client.mutation(api.sangha.submitForm, { tag: "sangha-programme", programmeId: "yuva", form, consent: true });
  assert.deepEqual(await client.query(api.sangha.myForms, {}), { programmeIds: ["yuva"], community: false });
  assert.deepEqual(await t.query(api.sangha.myForms, {}), { programmeIds: [], community: false });
});
