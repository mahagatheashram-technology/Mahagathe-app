import { v, ConvexError } from "convex/values";

import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { action, internalMutation, internalQuery } from "./_generated/server";
import { getUser } from "./lib/auth";
import { observeClock } from "./lib/time";
import { needPublished } from "./lib/content";
import { validateDonation } from "./lib/logic";

/**
 * One-time dāna through Razorpay Payment Links. Keys live only in Convex env vars:
 * RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, and (for the webhook) RAZORPAY_WEBHOOK_SECRET.
 * A donation is created "pending"; it becomes "success" only when Razorpay says the link is paid,
 * either through `checkDonation` (asked when the donor comes back) or the signed webhook in http.ts.
 */
const API = "https://api.razorpay.com/v1";
const MAX_RUPEES = 500000;
export const RETURN_PATH = "/razorpay/return";

function auth(): string {
  const id = process.env.RAZORPAY_KEY_ID; const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!id || !secret) throw new ConvexError("Online giving is not available yet.");
  return `Basic ${btoa(`${id}:${secret}`)}`;
}

export const createPending = internalMutation({
  args: { amount: v.number(), causeId: v.string() },
  returns: v.object({ id: v.id("donations"), purposeName: v.string(), amountPaise: v.number() }),
  handler: async (ctx, { amount, causeId }) => {
    const now = await observeClock(ctx);
    if (!Number.isInteger(amount) || amount < 1 || amount > MAX_RUPEES) throw new ConvexError(`Enter a whole amount between ₹1 and ₹${MAX_RUPEES.toLocaleString("en-IN")}.`);
    const amountPaise = validateDonation(amount, "INR");
    const purpose = await needPublished(ctx, "donationPurposes", causeId);
    const user = await getUser(ctx);
    const requestId = `rzp:${now}:${Math.random().toString(36).slice(2, 10)}`;
    const id = await ctx.db.insert("donations", {
      ...(user ? { userId: user._id } : {}), amountPaise, currency: "INR", purposeId: purpose._id, status: "pending",
      providerRef: `pending:${requestId}`, clientRequestId: requestId, createdAt: Date.now(),
    });
    return { id, purposeName: purpose.name, amountPaise };
  },
});

export const attachLink = internalMutation({
  args: { id: v.id("donations"), linkId: v.string() },
  returns: v.null(),
  handler: async (ctx, { id, linkId }) => { await ctx.db.patch(id, { providerRef: linkId }); return null; },
});

export const pendingLink = internalQuery({
  args: { id: v.id("donations") },
  returns: v.union(v.null(), v.object({ status: v.string(), linkId: v.string(), amountPaise: v.number() })),
  handler: async (ctx, { id }) => {
    const row = await ctx.db.get(id);
    return row ? { status: row.status, linkId: row.providerRef, amountPaise: row.amountPaise } : null;
  },
});

/** Starts a one-time gift. Returns the Razorpay page to open. Guests may give once; monthly giving is not offered yet. */
export const startDonation = action({
  args: { amount: v.number(), causeId: v.string() },
  returns: v.object({ donationId: v.id("donations"), url: v.string() }),
  handler: async (ctx, { amount, causeId }): Promise<{ donationId: Id<"donations">; url: string }> => {
    const authHeader = auth();
    const pending: { id: Id<"donations">; purposeName: string; amountPaise: number } = await ctx.runMutation(internal.payments.createPending, { amount, causeId });
    const site = process.env.CONVEX_SITE_URL;
    const res = await fetch(`${API}/payment_links`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: authHeader },
      body: JSON.stringify({
        amount: pending.amountPaise, currency: "INR", accept_partial: false, reference_id: pending.id,
        description: `Donation to Mahagathe Foundation, ${pending.purposeName}`.slice(0, 2048),
        notes: { cause: causeId, source: "mahagathe-app" },
        reminder_enable: false,
        ...(site ? { callback_url: `${site}${RETURN_PATH}?d=${pending.id}`, callback_method: "get" } : {}),
      }),
    });
    if (!res.ok) { console.error(`Razorpay payment link failed: HTTP ${res.status}`); throw new ConvexError("We could not start the payment. Please try again."); }
    const link = (await res.json()) as { id: string; short_url: string };
    await ctx.runMutation(internal.payments.attachLink, { id: pending.id, linkId: link.id });
    return { donationId: pending.id, url: link.short_url };
  },
});

/** Asks Razorpay whether the gift's link was paid, and settles the donation. Safe to call more than once. */
export const checkDonation = action({
  args: { id: v.id("donations") },
  returns: v.union(v.literal("pending"), v.literal("success"), v.literal("failed")),
  handler: async (ctx, { id }): Promise<"pending" | "success" | "failed"> => {
    const row: { status: string; linkId: string; amountPaise: number } | null = await ctx.runQuery(internal.payments.pendingLink, { id });
    if (!row) throw new ConvexError("Donation not found.");
    if (row.status !== "pending" || !row.linkId.startsWith("plink_")) return row.status as "pending" | "success" | "failed";
    const res = await fetch(`${API}/payment_links/${row.linkId}`, { headers: { Authorization: auth() } });
    if (!res.ok) { console.error(`Razorpay link status failed: HTTP ${res.status}`); return "pending"; }
    const link = (await res.json()) as { status: string; amount: number; currency: string; payments?: { payment_id: string; status: string }[] | null };
    const paid = link.status === "paid" ? link.payments?.find(p => p.status === "captured") ?? link.payments?.[0] : undefined;
    if (paid) {
      await ctx.runMutation(internal.dana.markDonationResult, { donationId: id, providerRef: row.linkId, amountPaise: link.amount, currency: link.currency, status: "success", receiptRef: paid.payment_id });
      return "success";
    }
    if (link.status === "cancelled" || link.status === "expired") {
      await ctx.runMutation(internal.dana.markDonationResult, { donationId: id, providerRef: row.linkId, amountPaise: link.amount, currency: link.currency, status: "failed" });
      return "failed";
    }
    return "pending";
  },
});
