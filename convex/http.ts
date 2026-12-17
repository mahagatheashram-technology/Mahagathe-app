import { httpRouter } from "convex/server";

import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { httpAction } from "./_generated/server";
import { RETURN_PATH } from "./payments";

const http = httpRouter();

/** Razorpay sends the donor here after paying; hand them back to the app's result screen. */
http.route({
  path: RETURN_PATH,
  method: "GET",
  handler: httpAction(async (_ctx, req) => {
    const id = new URL(req.url).searchParams.get("d") ?? "";
    const target = `mahagathe://give/result?id=${encodeURIComponent(id)}`;
    return new Response(null, { status: 302, headers: { Location: target } });
  }),
});

const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
/** Constant-time comparison of two hex strings. */
const same = (a: string, b: string) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

/** Signed Razorpay webhook (event: payment_link.paid). Settles the donation even if the donor never returns to the app. */
http.route({
  path: "/razorpay/webhook",
  method: "POST",
  handler: httpAction(async (ctx, req) => {
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) return new Response("Webhook not configured", { status: 503 });
    const body = await req.text();
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const expected = hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(body)));
    if (!same(expected, req.headers.get("x-razorpay-signature") ?? "")) return new Response("Bad signature", { status: 401 });
    const event = JSON.parse(body) as { event: string; payload?: { payment_link?: { entity?: { id: string; reference_id?: string; amount: number; currency: string } }; payment?: { entity?: { id: string } } } };
    if (event.event !== "payment_link.paid") return new Response("ignored", { status: 200 });
    const link = event.payload?.payment_link?.entity; const payment = event.payload?.payment?.entity;
    if (!link?.reference_id) return new Response("ignored", { status: 200 });
    try {
      await ctx.runMutation(internal.dana.markDonationResult, {
        donationId: link.reference_id as Id<"donations">, providerRef: link.id, amountPaise: link.amount, currency: link.currency, status: "success", receiptRef: payment?.id,
      });
    } catch (error) { console.error(`Webhook could not settle donation: ${(error as Error).message}`); }
    return new Response("ok", { status: 200 });
  }),
});

export default http;
