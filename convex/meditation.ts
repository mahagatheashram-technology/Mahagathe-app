/**
 * Round 2 meditation access (R2-MED-01/02/03). A Bandhu registers in the app; the Mahagathe team calls them,
 * they attend an introductory session, and authorised staff approve access here. Registration alone never
 * unlocks practice: the practice catalogue, audio URLs and the Mandala all ask `practiceAllowed` (lib/auth).
 * Fees are handled by the team outside the app.
 */
import { v, ConvexError } from "convex/values";
import { internal } from "./_generated/api";
import { mutation, query } from "./_generated/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";
import type { Doc, Id } from "./_generated/dataModel";
import { observeClock } from "./lib/time";
import { getUser, requireConsentedUser, requireRole } from "./lib/auth";
import { cleanRegistration, type MeditationPractice, type MeditationStatus } from "./lib/logic";
import * as V from "./lib/validators";

const statusResult = v.object({ samatha: V.meditationStatus, dhyanbhaari: V.meditationStatus, dhyanbhaariEligible: v.boolean() });

async function row(ctx: Pick<QueryCtx, "db">, userId: Id<"users">, practice: MeditationPractice) {
  return ctx.db.query("meditationAccess").withIndex("by_user_practice", q => q.eq("userId", userId).eq("practice", practice)).unique();
}
/** R2-MED-03: Dhyanbhaari registration needs a completed Samatha Mandala. */
async function completedMandala(ctx: Pick<QueryCtx, "db">, userId: Id<"users">) {
  const done = await ctx.db.query("mandalas").withIndex("by_user_status", q => q.eq("userId", userId).eq("status", "completed")).first();
  return done !== null;
}
async function statusFor(ctx: Pick<QueryCtx, "db">, user: Doc<"users"> | null) {
  if (!user) return { samatha: "none" as const, dhyanbhaari: "none" as const, dhyanbhaariEligible: false };
  const [samatha, dhyanbhaari, eligible] = await Promise.all([row(ctx, user._id, "samatha"), row(ctx, user._id, "dhyanbhaari"), completedMandala(ctx, user._id)]);
  return { samatha: samatha?.status ?? "none", dhyanbhaari: dhyanbhaari?.status ?? "none", dhyanbhaariEligible: eligible };
}

/** The signed-in Bandhu's own access states. Guests get `none`. */
export const myAccess = query({
  args: {},
  returns: statusResult,
  handler: async (ctx) => {
    await observeClock(ctx);
    return statusFor(ctx, await getUser(ctx));
  },
});

/**
 * R2-MED-01 / R2-REG-02: register for Samatha or Dhyanbhaari. The server validates every field again,
 * and a second submission returns the existing registration instead of creating another.
 */
export const register = mutation({
  args: { practice: V.meditationPractice, form: V.meditationRegistration },
  returns: V.meditationStatus,
  handler: async (ctx, { practice, form }) => {
    const now = await observeClock(ctx);
    const user = await requireConsentedUser(ctx);
    let clean: ReturnType<typeof cleanRegistration>;
    try { clean = cleanRegistration(form); } catch (error) { throw new ConvexError((error as Error).message); }
    if (practice === "dhyanbhaari" && !(await completedMandala(ctx, user._id)))
      throw new ConvexError("Complete the Samatha Mandala before registering for Dhyanbhaari.");
    const existing = await row(ctx, user._id, practice);
    if (existing) return existing.status;
    const id = await ctx.db.insert("meditationAccess", { userId: user._id, tag: practice === "samatha" ? "samatha-meditation" : "dhyanbhaari", practice, status: "registered", ...clean, createdAt: now, updatedAt: now });
    await ctx.scheduler.runAfter(0, internal.alerts.formSubmitted, { form: `${practice === "samatha" ? "Samatha" : "Dhyanbhaari"} registration`, name: clean.name, city: clean.city, id });
    return "registered";
  },
});

const pendingResult = v.object({
  userId: v.id("users"), practice: V.meditationPractice, status: V.meditationStatus,
  name: v.string(), phone: v.string(), email: v.optional(v.string()), city: v.string(), createdAt: v.number(), updatedAt: v.number(),
});
/** R2-MED-02: staff list of registrations in one state (default: everyone not yet approved). */
export const registrations = query({
  args: { practice: V.meditationPractice, status: v.optional(V.meditationStatus) },
  returns: v.array(pendingResult),
  handler: async (ctx, { practice, status }) => {
    await requireRole(ctx, "practiceApprover");
    const states: MeditationStatus[] = status ? [status] : ["registered", "attendancePending", "awaitingApproval"];
    const rows = (await Promise.all(states.map(s => ctx.db.query("meditationAccess").withIndex("by_practice_status", q => q.eq("practice", practice).eq("status", s)).collect()))).flat();
    return rows.sort((a, b) => a.createdAt - b.createdAt).map(r => ({
      userId: r.userId, practice: r.practice, status: r.status, name: r.name, phone: r.phone, email: r.email, city: r.city, createdAt: r.createdAt, updatedAt: r.updatedAt,
    }));
  },
});

async function setStatus(ctx: MutationCtx, actor: Doc<"users">, userId: Id<"users">, practice: MeditationPractice, to: MeditationStatus, note: string | undefined, now: number) {
  const existing = await row(ctx, userId, practice);
  const from: MeditationStatus = existing?.status ?? "none";
  if (from === to) return;
  if (!existing) throw new ConvexError("This Bandhu has not registered for this practice.");
  if (to === "none") await ctx.db.delete(existing._id);
  else await ctx.db.patch(existing._id, { status: to, updatedAt: now, ...(to === "approved" ? { decidedBy: actor._id, decidedAt: now } : { decidedBy: undefined, decidedAt: undefined }) });
  // Recommended audit safeguard: who changed access, when, and from what.
  await ctx.db.insert("meditationAccessAudit", { userId, practice, actorId: actor._id, from, to, note, createdAt: now });
}

/**
 * R2-MED-02 / R2-MED-03: authorised staff move a registration along (call made, attendance confirmed, approved),
 * or withdraw it. Approving Samatha never approves Dhyanbhaari; each practice has its own row.
 */
export const setAccess = mutation({
  args: { userId: v.id("users"), practice: V.meditationPractice, status: V.meditationStatus, note: v.optional(v.string()) },
  returns: v.null(),
  handler: async (ctx, { userId, practice, status, note }) => {
    const now = await observeClock(ctx);
    const actor = await requireRole(ctx, "practiceApprover");
    if (note !== undefined && note.length > 500) throw new ConvexError("Keep the note under 500 characters.");
    await setStatus(ctx, actor, userId, practice, status, note?.trim() || undefined, now);
    return null;
  },
});
