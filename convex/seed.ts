import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalMutation } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import type { Id } from "./_generated/dataModel";
import type { ContentTable } from "./lib/content";
import { bySlug } from "./lib/content";
import * as fixtures from "../src/data/fixtures";

/** Insert missing fixture slugs only. Never overwrite editorial changes or
 * create fake users, consents, enrollments, registrations, or completions. */
async function ensure<T extends ContentTable>(
  ctx: MutationCtx,
  table: T,
  slug: string,
  insert: () => Promise<Id<T>>,
): Promise<Id<T>> {
  const existing = await bySlug(ctx, table, slug);
  return existing ? (existing._id as Id<T>) : insert();
}

/** Content delivered after a deployment was first seeded: update demo rows in place, like events below.
 * Rows an editor has published (non-demo) are never touched. */
async function refreshDemo<T extends ContentTable>(ctx: MutationCtx, table: T, slug: string, patch: Record<string, unknown>) {
  const row = await bySlug(ctx, table, slug);
  if (row && (row as { demo?: boolean }).demo === true) await ctx.db.patch(row._id, patch as never);
}

/** `production: true` seeds the approved content only: none of the sample gatherings. Run it once on the prod deployment. */
export const run = internalMutation({
  args: { production: v.optional(v.boolean()) },
  returns: v.null(),
  handler: async (ctx, { production = false }) => {
    const clock = await ctx.db.query("serverClock").withIndex("by_key", q => q.eq("key", "clock")).unique();
    if (!clock) await ctx.db.insert("serverClock", { key: "clock", updatedAt: Date.now() });
    // This explicit demo-only exception is required by the zero-key milestone.
    // It is NOT editorial approval or rights clearance. Never use these source
    // records to approve production content in the CMS.
    const meta = { status: "published" as const, demo: true };
    const teaching = await ensure(ctx, "sources", "demo-wisdom-source", () =>
      ctx.db.insert("sources", {
        ...meta,
        slug: "demo-wisdom-source",
        book: fixtures.vakyams[0].source.title,
        edition: "[Edition pending approval]",
        range: "[Talk title, date]",
        licenceStatus: "pending",
        reviewDate: "[date]",
        detail: fixtures.vakyams[0].source.detail,
        canon: "teaching",
      }),
    );
    const bori = await ensure(ctx, "sources", "demo-bori-source", () =>
      ctx.db.insert("sources", {
        ...meta,
        slug: "demo-bori-source",
        book: "Mahabharata",
        edition: "BORI critical edition",
        range: "Ādi [range]",
        licenceStatus: "pending",
        reviewDate: "[date]",
        detail: "[Source and rights pending review]",
        canon: "bori-critical-edition",
      }),
    );
    for (const item of fixtures.vakyams) {
      // Each delivered Vākyam has its own source document and date, so each gets its own source row.
      const sourceSlug = `demo-wisdom-source-${item.id}`;
      const ownSource = await ensure(ctx, "sources", sourceSlug, () =>
        ctx.db.insert("sources", {
          ...meta,
          slug: sourceSlug,
          book: item.source.title,
          edition: "[Edition pending approval]",
          range: "[Talk title, date]",
          licenceStatus: "pending",
          reviewDate: "[date]",
          detail: item.source.detail,
          canon: "teaching",
        }),
      );
      // Demo rows seeded before the content delivery held four sample sayings we wrote ourselves.
      // Replace a demo row's text with the delivered Vākyam. Editorial (non-demo) rows are never touched.
      const old = await bySlug(ctx, "vakyams", item.id);
      if (old && old.demo === true && (old.text !== item.text || old.publishDate !== item.date || old.attribution !== item.attribution)) {
        await ctx.db.patch(old._id, { sourceId: ownSource, text: item.text, meaning: item.meaning, theme: item.theme, verbatim: item.verbatim, attribution: item.attribution, publishDate: item.date, day: item.day, helpTopic: item.helpTopic, practiceMinutes: item.practiceMinutes, reviewStatus: item.reviewStatus });
      }
      await ensure(ctx, "vakyams", item.id, () =>
        ctx.db.insert("vakyams", {
          ...meta,
          slug: item.id,
          text: item.text,
          meaning: item.meaning,
          theme: item.theme,
          verbatim: item.verbatim,
          attribution: item.attribution,
          sourceId: ownSource,
          publishDate: item.date,
          day: item.day, helpTopic: item.helpTopic, practiceMinutes: item.practiceMinutes, reviewStatus: item.reviewStatus,
        }),
      );
    }
    for (const item of fixtures.practices) {
      await ensure(ctx, "practices", item.id, () =>
        ctx.db.insert("practices", {
          ...meta,
          slug: item.id,
          title: item.title,
          subtitle: item.subtitle,
          description: item.description,
          durationSec: item.durationSec,
          access: item.access,
          preparation: item.preparation,
          order: item.order,
          programId: item.id === "dhyanbhaari" ? "dhyanbhaari" : "samatha",
          sourceId: teaching,
        }),
      );
      await refreshDemo(ctx, "practices", item.id, { title: item.title, subtitle: item.subtitle, description: item.description, preparation: item.preparation });
    }
    const seasonIds = new Map<string, Id<"seasons">>();
    for (const item of fixtures.seasons) {
      const id = await ensure(ctx, "seasons", item.id, () =>
        ctx.db.insert("seasons", {
          ...meta,
          slug: item.id,
          number: item.number,
          roman: item.roman,
          name: item.name,
          devanagari: item.devanagari,
          title: item.title,
          blurb: item.blurb,
          availability: item.status,
        }),
      );
      await refreshDemo(ctx, "seasons", item.id, { name: item.name, devanagari: item.devanagari, title: item.title, blurb: item.blurb, availability: item.status });
      seasonIds.set(item.id, id);
    }
    for (const item of fixtures.episodes) {
      const seasonId = seasonIds.get(item.seasonId)!;
      await ensure(ctx, "episodes", item.id, () =>
        ctx.db.insert("episodes", {
          ...meta,
          slug: item.id,
          seasonId,
          number: item.number,
          title: item.title,
          readMinutes: item.readMinutes,
          boriRange: item.boriRange,
          paragraphs: item.paragraphs,
          reflection: item.reflection,
          questions: item.questions,
          sourceId: bori,
          ownWordsConfirmed: false,
          paragraphRanges: item.paragraphs.map(() => item.boriRange),
          reviewStatus: item.reviewStatus,
        }),
      );
      await refreshDemo(ctx, "episodes", item.id, { number: item.number, title: item.title, readMinutes: item.readMinutes, boriRange: item.boriRange, paragraphs: item.paragraphs, reflection: item.reflection, questions: item.questions, paragraphRanges: item.paragraphs.map(() => item.boriRange), reviewStatus: item.reviewStatus });
    }
    for (const [order, item] of fixtures.vibhagas.entries()) {
      await ensure(ctx, "vibhagas", item.id, () =>
        ctx.db.insert("vibhagas", {
          ...meta,
          slug: item.id,
          name: item.name,
          tagline: item.tagline,
          photo: item.photo,
          vibhaga: item.vibhaga,
          about: item.about,
          order,
        }),
      );
      // 18 Dec 2026: the ayuri.org names and words reach deployments seeded earlier; the old "Our contribution" line goes.
      await refreshDemo(ctx, "vibhagas", item.id, { name: item.name, tagline: item.tagline, photo: item.photo, about: item.about, contribution: undefined, order });
    }
    for (const item of production ? [] : fixtures.events) {
      await ensure(ctx, "events", item.id, () =>
        ctx.db.insert("events", {
          ...meta,
          slug: item.id,
          title: item.title,
          startsAt: Date.parse(item.startsAt),
          place: item.place,
          timeLabel: item.timeLabel,
          eligibility: item.eligibility,
          capacity: item.placesLeft,
          imageKey: item.imageKey,
          enrollmentRequired: item.id === "ev-sunday-sitting",
          programId: "samatha",
          pathwayId: item.pathwayId,
        }),
      );
      const event = await bySlug(ctx, "events", item.id);
      // Old demo rows (seeded before the "Mahagathe Ashram" rename) are refreshed from the fixture. Editorial rows are never touched.
      if (event && event.demo === true) {
        const patch: { title?: string; place?: string; timeLabel?: string; eligibility?: string } = {};
        if (event.title !== item.title) patch.title = item.title;
        if (event.place !== item.place) patch.place = item.place;
        if (event.timeLabel !== item.timeLabel) patch.timeLabel = item.timeLabel;
        if (event.eligibility !== item.eligibility) patch.eligibility = item.eligibility;
        if (Object.keys(patch).length) await ctx.db.patch(event._id, patch);
      }
      if (event && event.startsAt > Date.now()) await ctx.scheduler.runAt(event.startsAt, internal.cms.refreshEvent, { slug: event.slug, boundary: event.startsAt });
    }
    for (const item of fixtures.pathways) {
      await ensure(ctx, "pathways", item.id, () =>
        ctx.db.insert("pathways", {
          ...meta,
          slug: item.id,
          name: item.name,
          about: item.about,
          titleDev: item.titleDev, tagline: item.tagline, featured: item.featured, ageRange: item.ageRange,
          whatWeDo: item.whatWeDo, parentNote: item.parentNote,
        }),
      );
      await refreshDemo(ctx, "pathways", item.id, { about: item.about, whatWeDo: item.whatWeDo, parentNote: item.parentNote });
    }
    await ensure(ctx, "parampara", "default", () =>
      ctx.db.insert("parampara", {
        ...meta,
        slug: "default",
        ...fixtures.parampara,
        sourceId: teaching,
      }),
    );
    await refreshDemo(ctx, "parampara", "default", { guru: fixtures.parampara.guru });
    for (const [order, item] of fixtures.donationPurposes.entries()) {
      await ensure(ctx, "donationPurposes", item.id, () =>
        ctx.db.insert("donationPurposes", {
          ...meta,
          slug: item.id,
          name: item.name,
          tagline: item.tagline,
          order,
        }),
      );
      // R2-DAN-01: renamed causes reach deployments seeded earlier.
      await refreshDemo(ctx, "donationPurposes", item.id, { name: item.name, tagline: item.tagline, order });
    }
    await ensure(ctx, "appSettings", "default", () =>
      ctx.db.insert("appSettings", {
        ...meta,
        slug: "default",
        smallSteps: fixtures.smallSteps,
        donationPresets: fixtures.donationPresets,
        contact: fixtures.contact,
        links: fixtures.links,
        // Preserve visual-demo fixtures without presenting fictitious community
        // activity or theme counts as real server records.
        demoMandalaDays: fixtures.mandalaDays,
        demoGroupCount: fixtures.groupCount,
        demoThemeSummaries: fixtures.themeSummaries,
      }),
    );
    await refreshDemo(ctx, "appSettings", "default", { donationPresets: fixtures.donationPresets, demoThemeSummaries: fixtures.themeSummaries });
    for (const item of fixtures.yakshaQuestions) {
      const old = await ctx.db.query('yakshaQuestions').withIndex('by_slug', q => q.eq('slug', item.id)).unique();
      const { id, ...fields } = item;
      // Seeded riddles follow the delivery (alpha: all run, with their review status); editorial rows are left alone.
      if (!old) await ctx.db.insert('yakshaQuestions', { slug: id, ...fields, demo: true });
      else if (old.demo === true) await ctx.db.patch(old._id, fields);
    }
    for (const item of fixtures.series) {
      const old = await ctx.db.query('series').withIndex('by_slug', q => q.eq('slug', item.id)).unique();
      // Series have no editorial path (seed only), so existing rows follow the fixtures.
      const { id, ...fields } = item;
      if (!old) await ctx.db.insert('series', { slug: id, ...fields }); else await ctx.db.replace(old._id, { slug: id, ...fields });
    }
    return null;
  },
});
