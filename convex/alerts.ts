import { v } from "convex/values";

import { internalAction } from "./_generated/server";

/**
 * Tells the team a form was submitted. Posts `{ text, form, id }` to the webhook in the Convex env var
 * FORM_ALERT_WEBHOOK_URL (Slack, Google Chat, Zapier or similar). With no webhook set it does nothing.
 * The alert carries the form, name and city only; the full submission stays in Convex.
 */
export const formSubmitted = internalAction({
  args: { form: v.string(), name: v.string(), city: v.optional(v.string()), id: v.string() },
  returns: v.null(),
  handler: async (_ctx, { form, name, city, id }) => {
    const url = process.env.FORM_ALERT_WEBHOOK_URL;
    if (!url) return null;
    const text = `New ${form}: ${name}${city ? `, ${city}` : ""}. Open the Convex dashboard for the details.`;
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, form, id }) });
    if (!res.ok) console.error(`Form alert failed with HTTP ${res.status}`);
    return null;
  },
});
