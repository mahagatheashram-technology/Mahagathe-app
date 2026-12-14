import { ConvexError } from "convex/values";
import type { Doc } from "../_generated/dataModel";
import type { QueryCtx } from "../_generated/server";
import { observeClock } from "./time";
import { canStorePersonalData } from "./logic";

export async function getUser(
  ctx: Pick<QueryCtx, "auth" | "db">,
): Promise<Doc<"users"> | null> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) return null;
  // tokenIdentifier includes the issuer and is safer than a bare subject lookup.
  return ctx.db
    .query("users")
    .withIndex("by_token", (q) =>
      q.eq("tokenIdentifier", identity.tokenIdentifier),
    )
    .unique();
}

export async function requireUser(
  ctx: Pick<QueryCtx, "auth" | "db">,
): Promise<Doc<"users">> {
  const user = await getUser(ctx);
  if (!user)
    throw new ConvexError("Sign in and finish account setup to continue.");
  return user;
}

export async function requireRole(
  ctx: Pick<QueryCtx, "auth" | "db">,
  role: "editor" | "reviewer" | "admin" | "practiceApprover",
) {
  const user = await requireConsentedUser(ctx);
  if (!user.staffRoles.includes(role) && !user.staffRoles.includes("admin")) {
    throw new ConvexError(`The ${role} role is required.`);
  }
  return user;
}

/** Every personal-data write uses this, not just onboarding. */
export async function requireConsentedUser(ctx: Pick<QueryCtx, "auth" | "db">) {
  const user = await requireUser(ctx);
  const profile = await ctx.db
    .query("profiles")
    .withIndex("by_user", (q) => q.eq("userId", user._id))
    .unique();
  if (
    !profile ||
    !canStorePersonalData(
      profile.ageBand,
      profile.guardianConsent === "granted",
    )
  ) {
    throw new ConvexError(
      "Select an age band and obtain guardian consent before continuing.",
    );
  }
  return user;
}

export async function isEnrolled(
  ctx: Pick<QueryCtx, "db">,
  user: Doc<"users"> | null,
  programId?: string,
) {
  if (!user) return false;
  const rows = await ctx.db
    .query("enrollments")
    .withIndex("by_user_program", (q) => q.eq("userId", user._id))
    .collect();
  await observeClock(ctx);
  const now = Date.now();
  return rows.some(
    (row) =>
      row.status === "active" &&
      (row.expiry === undefined || row.expiry > now) &&
      (programId === undefined || row.programId === programId),
  );
}

/** R2-MED: which gated practice a practice row belongs to. Every Samatha practice needs Samatha approval. */
export function meditationFor(practice: Pick<Doc<'practices'>, 'slug'>): 'samatha' | 'dhyanbhaari' {
  return practice.slug === 'dhyanbhaari' ? 'dhyanbhaari' : 'samatha';
}

/** R2-MED-01/02/03: only staff approval (or an earlier explicit grant) opens a practice. Registration alone never does. */
export async function meditationApproved(ctx: Pick<QueryCtx, 'db'>, user: Doc<'users'> | null, practice: 'samatha' | 'dhyanbhaari'): Promise<boolean> {
  if (!user) return false;
  const row = await ctx.db.query('meditationAccess').withIndex('by_user_practice', q => q.eq('userId', user._id).eq('practice', practice)).unique();
  return row?.status === 'approved';
}

/**
 * Round 2: the server-authoritative practice gate used by the catalogue, audio and the Mandala.
 * The practice's old `free` flag no longer opens it. Earlier explicit grants (an active enrollment, or the
 * v14 Dhyanbhaari unlock) still count, pending IT's decision on existing practitioners.
 */
export async function practiceAllowed(ctx: Pick<QueryCtx, 'db'>, user: Doc<'users'> | null, practice: Pick<Doc<'practices'>, 'slug' | 'programId'>): Promise<boolean> {
  if (!user) return false;
  if (await meditationApproved(ctx, user, meditationFor(practice))) return true;
  return hasPracticeUnlock(ctx, user, practice);
}

/** v14 attendance flag is independent of general course enrollment. */
export async function hasPracticeUnlock(ctx: Pick<QueryCtx, 'db'>, user: Doc<'users'> | null, practice: Pick<Doc<'practices'>, 'slug' | 'programId'>): Promise<boolean> {
  if (practice.slug !== 'dhyanbhaari') return isEnrolled(ctx, user, practice.programId);
  if (!user) return false;
  return (await ctx.db.query('practiceUnlocks').withIndex('by_user', q => q.eq('userId', user._id)).unique())?.dhyanbhaari ?? false;
}
