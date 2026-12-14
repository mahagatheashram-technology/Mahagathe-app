import { observeClock } from "./lib/time";
import { v, ConvexError } from "convex/values";
import { query, mutation } from "./_generated/server";
import type { QueryCtx } from "./_generated/server";
import type { Doc } from "./_generated/dataModel";
import { getUser, requireConsentedUser } from "./lib/auth";
import {
  isPublished,
  needPublished,
  publishedBySlug,
  sourceApproved,
} from "./lib/content";
import * as V from "./lib/validators";
import { explorerMayRead } from "./lib/logic";

export async function visibleEpisode(
  ctx: Pick<QueryCtx, "db">,
  episode: Doc<"episodes">,
) {
  if (!isPublished(episode) || !episode.sourceId) return false;
  const source = await ctx.db.get(episode.sourceId);
  return sourceApproved(source) && source.canon === "bori-critical-edition";
}
async function episodesFor(ctx: Pick<QueryCtx, "db">, season: Doc<"seasons">) {
  const rows = await ctx.db
    .query("episodes")
    .withIndex("by_season_status", (q) =>
      q.eq("seasonId", season._id).eq("status", "published"),
    )
    .collect();
  const visible = await Promise.all(
    rows.map(async (item) => ((await visibleEpisode(ctx, item)) ? item : null)),
  );
  return visible
    .filter((row) => row !== null)
    .sort((a, b) => a.number - b.number);
}
async function publishedSeasons(ctx: Pick<QueryCtx, "db">) {
  return (await ctx.db.query("seasons").withIndex("by_status", (q) => q.eq("status", "published")).collect())
    .filter((s) => isPublished(s))
    .sort((a, b) => a.number - b.number);
}
/** `explorer`: the reader has no account, so episodes past the first three come back locked, without their text (ACC-06). */
async function present(ctx: Pick<QueryCtx, "db">, item: Doc<"episodes">, explorer = false) {
  const season = await ctx.db.get(item.seasonId);
  if (!season || !isPublished(season) || !(await visibleEpisode(ctx, item)))
    return null;
  const list = await episodesFor(ctx, season);
  let next: Doc<"episodes"> | undefined = list.find((row) => row.number > item.number);
  let previous: Doc<"episodes"> | undefined = [...list].reverse().find((row) => row.number < item.number);
  if (!next || !previous) {
    // The ends of a parva lead on to the neighbouring published parvas.
    const all = await publishedSeasons(ctx);
    for (const s of all.filter((x) => x.number > season.number)) { if (next) break; next = (await episodesFor(ctx, s))[0]; }
    for (const s of all.filter((x) => x.number < season.number).reverse()) { if (previous) break; previous = (await episodesFor(ctx, s)).at(-1); }
  }
  const locked = explorer && !explorerMayRead(season.number, item.number);
  return {
    id: item.slug,
    seasonId: season.slug,
    number: item.number,
    title: item.title,
    readMinutes: item.readMinutes,
    seasonTitle: season.title,
    totalInSeason: list.length,
    boriRange: item.boriRange,
    paragraphs: locked ? [] : item.paragraphs,
    reflection: locked ? "" : item.reflection,
    questions: locked ? [] : item.questions,
    nextEpisodeId: next?.slug ?? null,
    previousEpisodeId: previous?.slug ?? null,
    ...(locked ? { locked: true } : {}),
    ...(item.reviewStatus === undefined ? {} : { reviewStatus: item.reviewStatus }),
  };
}
export const seasons = query({
  args: {},
  returns: v.array(V.seasonResult),
  handler: async (ctx) => {
    await observeClock(ctx);
    const rows = await ctx.db
      .query("seasons")
      .withIndex("by_status", (q) => q.eq("status", "published"))
      .collect();
    return Promise.all(
      rows
        .filter((row) => isPublished(row))
        .sort((a, b) => a.number - b.number)
        .map(async (row) => ({
          id: row.slug,
          number: row.number,
          roman: row.roman,
          name: row.name,
          devanagari: row.devanagari,
          title: row.title,
          blurb: row.blurb,
          episodeCount: (await episodesFor(ctx, row)).length,
          status: row.availability,
        })),
    );
  },
});
export const seasonEpisodes = query({
  args: { seasonId: v.string() },
  returns: v.array(V.episodeResult),
  handler: async (ctx, { seasonId }) => {
    await observeClock(ctx);
    const season = await publishedBySlug(ctx, "seasons", seasonId);
    if (!season) return [];
    const list = await episodesFor(ctx, season);
    const explorer = (await getUser(ctx)) === null;
    const values = await Promise.all(list.map((row) => present(ctx, row, explorer)));
    return values.filter((row) => row !== null);
  },
});
export const episode = query({
  args: { id: v.string() },
  returns: v.union(V.episodeResult, v.null()),
  handler: async (ctx, { id }) => {
    await observeClock(ctx);
    const item = await publishedBySlug(ctx, "episodes", id);
    return item ? present(ctx, item, (await getUser(ctx)) === null) : null;
  },
});
export const continueReading = query({
  args: {},
  returns: v.union(V.readingResult, v.null()),
  handler: async (ctx) => {
    await observeClock(ctx);
    const user = await getUser(ctx);
    if (!user) return null;
    const last = await ctx.db
      .query("readingPositions")
      .withIndex("by_user_updated", (q) => q.eq("userId", user._id))
      .order("desc")
      .first();
    if (!last) return null;
    let item = await ctx.db.get(last.episodeId);
    if (!item || !(await visibleEpisode(ctx, item))) return null;
    let progress = last.progress;
    if (progress >= 1) {
      // D07 / MHB-06: a finished episode resumes at the next one, from the top (or where it was left).
      const nextSlug = (await present(ctx, item))?.nextEpisodeId;
      const nextItem = nextSlug ? await publishedBySlug(ctx, "episodes", nextSlug) : null;
      if (!nextItem || !(await visibleEpisode(ctx, nextItem))) return null;
      const row = await ctx.db.query("readingPositions").withIndex("by_user_episode", (q) => q.eq("userId", user._id).eq("episodeId", nextItem._id)).unique();
      item = nextItem;
      progress = row && row.progress < 1 ? row.progress : 0;
    }
    const season = await ctx.db.get(item.seasonId);
    if (!season || !isPublished(season)) return null;
    return {
      episode: {
        id: item.slug,
        seasonId: season.slug,
        number: item.number,
        title: item.title,
        readMinutes: item.readMinutes,
        seasonTitle: season.title,
        seasonDevanagari: season.devanagari,
        seasonRoman: season.roman,
      },
      progress,
      minutesLeft: Math.max(
        1,
        Math.round(item.readMinutes * (1 - progress)),
      ),
    };
  },
});
export const saveReadingPosition = mutation({
  args: { episodeId: v.string(), progress: v.number() },
  returns: v.number(),
  handler: async (ctx, { episodeId, progress }) => {
    await observeClock(ctx);
    const user = await requireConsentedUser(ctx);
    if (!Number.isFinite(progress) || progress < 0 || progress > 1)
      throw new ConvexError("Progress must be between 0 and 1.");
    const item = await needPublished(ctx, "episodes", episodeId);
    if (!(await present(ctx, item)))
      throw new ConvexError("This episode is unavailable.");
    const row = await ctx.db
      .query("readingPositions")
      .withIndex("by_user_episode", (q) =>
        q.eq("userId", user._id).eq("episodeId", item._id),
      )
      .unique();
    const next = Math.max(row?.progress ?? 0, progress);
    // A stale offline retry cannot make an older episode the resume card.
    if (row && next === row.progress) return next;
    if (row)
      await ctx.db.patch(row._id, { progress: next, updatedAt: Date.now() });
    else
      await ctx.db.insert("readingPositions", {
        userId: user._id,
        episodeId: item._id,
        progress: next,
        updatedAt: Date.now(),
      });
    return next;
  },
});

/** W-08: zero means unseen; the client preserves undefined until this resolves. */
export const readingPosition = query({
  args: { episodeId: v.string() }, returns: v.number(),
  handler: async (ctx, { episodeId }) => {
    const user = await getUser(ctx);
    if (!user) return 0;
    const item = await publishedBySlug(ctx, "episodes", episodeId);
    if (!item || !(await visibleEpisode(ctx, item))) return 0;
    const row = await ctx.db.query("readingPositions").withIndex("by_user_episode", q => q.eq("userId", user._id).eq("episodeId", item._id)).unique();
    return row?.progress ?? 0;
  },
});

/** R2-MHB-02: the signed-in Bandhu's private reflection on one episode. Guests and other accounts get null. */
export const reflectionNote = query({
  args: { episodeId: v.string() },
  returns: v.union(v.object({ text: v.string(), updatedAt: v.number() }), v.null()),
  handler: async (ctx, { episodeId }) => {
    const user = await getUser(ctx);
    if (!user) return null;
    const episode = await publishedBySlug(ctx, "episodes", episodeId);
    if (!episode) return null;
    const row = await ctx.db.query("reflectionNotes").withIndex("by_user_episode", q => q.eq("userId", user._id).eq("episodeId", episode._id)).unique();
    return row ? { text: row.text, updatedAt: row.updatedAt } : null;
  },
});

export const REFLECTION_MAX = 5000;
/** R2-MHB-02: saves (or, when blank, clears) the Bandhu's own note. Notes never block reading. */
export const saveReflectionNote = mutation({
  args: { episodeId: v.string(), text: v.string() },
  returns: v.null(),
  handler: async (ctx, { episodeId, text }) => {
    const now = await observeClock(ctx);
    const user = await requireConsentedUser(ctx);
    const episode = await needPublished(ctx, "episodes", episodeId);
    if (!(await visibleEpisode(ctx, episode))) throw new ConvexError("This episode is unavailable.");
    const body = text.trim();
    if (body.length > REFLECTION_MAX) throw new ConvexError(`Keep your reflection under ${REFLECTION_MAX} characters.`);
    const row = await ctx.db.query("reflectionNotes").withIndex("by_user_episode", q => q.eq("userId", user._id).eq("episodeId", episode._id)).unique();
    if (!body) { if (row) await ctx.db.delete(row._id); return null; }
    if (row) await ctx.db.patch(row._id, { text: body, updatedAt: now });
    else await ctx.db.insert("reflectionNotes", { userId: user._id, episodeId: episode._id, text: body, updatedAt: now });
    return null;
  },
});
