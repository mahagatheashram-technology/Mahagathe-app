import { observeClock } from "./lib/time";
import { v, ConvexError } from "convex/values";
import { internal } from "./_generated/api";
import { query, mutation } from "./_generated/server";
import {
  getUser,
  requireConsentedUser,
  requireUser,
  isEnrolled,
} from "./lib/auth";
import { isPublished, needPublished, publishedBySlug, sourceApproved } from "./lib/content";
import { boundedText } from "./lib/logic";
import * as V from "./lib/validators";

export const events = query({
  args: { limit: v.optional(v.number()) },
  returns: v.array(V.eventResult),
  handler: async (ctx, { limit }) => {
    const now = await observeClock(ctx);
    if (
      limit !== undefined &&
      (!Number.isInteger(limit) || limit < 1 || limit > 100)
    )
      throw new ConvexError("Limit must be 1–100.");
    const user = await getUser(ctx);
    const rows = await ctx.db
      .query("events")
      .withIndex("by_status_start", (q) => q.eq("status", "published").gt("startsAt", now))
      .collect();
    return Promise.all(
      rows
        .filter((row) => isPublished(row))
        .slice(0, limit)
        .map(async (row) => {
          const registrations = await ctx.db
            .query("registrations")
            .withIndex("by_event_status", (q) =>
              q.eq("eventId", row._id).eq("status", "registered"),
            )
            .collect();
          const vibhaga = row.vibhagaId
            ? await ctx.db.get(row.vibhagaId)
            : null;
          return {
            id: row.slug,
            title: row.title,
            startsAt: new Date(row.startsAt).toISOString(),
            place: row.place,
            timeLabel: row.timeLabel,
            eligibility: row.eligibility,
            placesLeft:
              row.capacity === null
                ? null
                : Math.max(0, row.capacity - registrations.length),
            imageKey: row.imageKey,
            vibhagaId: vibhaga?.slug,
            pathwayId: row.pathwayId,
            registered: registrations.some((r) => r.userId === user?._id),
          };
        }),
    );
  },
});
export const register = mutation({
  args: { eventId: v.string() },
  returns: v.id("registrations"),
  handler: async (ctx, { eventId }) => {
    await observeClock(ctx);
    const user = await requireConsentedUser(ctx);
    const event = await needPublished(ctx, "events", eventId);
    const existing = await ctx.db
      .query("registrations")
      .withIndex("by_user_event", (q) =>
        q.eq("userId", user._id).eq("eventId", event._id),
      )
      .unique();
    if (existing?.status === "registered") return existing._id;
    if (event.startsAt <= Date.now())
      throw new ConvexError("Registration for this event has closed.");
    if (
      event.enrollmentRequired &&
      !(await isEnrolled(ctx, user, event.programId))
    )
      throw new ConvexError("Enrollment is required for this event.");
    const registrations = await ctx.db
      .query("registrations")
      .withIndex("by_event_status", (q) =>
        q.eq("eventId", event._id).eq("status", "registered"),
      )
      .collect();
    if (event.capacity !== null && registrations.length >= event.capacity)
      throw new ConvexError("This event is full.");
    if (existing) {
      await ctx.db.patch(existing._id, {
        status: "registered",
        updatedAt: Date.now(),
      });
      return existing._id;
    }
    return ctx.db.insert("registrations", {
      userId: user._id,
      eventId: event._id,
      status: "registered",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
  },
});
export const unregister = mutation({
  args: { eventId: v.string() },
  returns: v.null(),
  handler: async (ctx, { eventId }) => {
    await observeClock(ctx);
    const user = await requireUser(ctx);
    // Cancellation remains possible after withdrawal.
    const event = await ctx.db
      .query("events")
      .withIndex("by_slug", (q) => q.eq("slug", eventId))
      .unique();
    if (!event) return null;
    const row = await ctx.db
      .query("registrations")
      .withIndex("by_user_event", (q) =>
        q.eq("userId", user._id).eq("eventId", event._id),
      )
      .unique();
    if (row)
      await ctx.db.patch(row._id, {
        status: "cancelled",
        updatedAt: Date.now(),
      });
    return null;
  },
});
export const vibhagas = query({
  args: {},
  returns: v.array(
    v.object({
      id: v.string(),
      name: v.string(),
      tagline: v.string(),
      photo: v.optional(V.photo),
      vibhaga: v.string(),
      about: v.string(),
      contribution: v.optional(v.string()),
    }),
  ),
  handler: async (ctx) => {
    await observeClock(ctx);
    const rows = await ctx.db
      .query("vibhagas")
      .withIndex("by_status", (q) => q.eq("status", "published"))
      .collect();
    return rows
      .filter((row) => isPublished(row))
      .sort((a, b) => (a.order ?? Infinity) - (b.order ?? Infinity))
      .map((row) => ({
        id: row.slug,
        name: row.name,
        tagline: row.tagline,
        ...(row.photo === undefined ? {} : { photo: row.photo }),
        vibhaga: row.vibhaga ?? "[Vibhāga, to confirm]",
        about: row.about,
        ...(row.contribution === undefined ? {} : { contribution: row.contribution }),
      }));
  },
});
export const pathways = query({
  args: {},
  returns: v.array(V.programResult),
  handler: async (ctx) => {
    await observeClock(ctx);
    const rows = await ctx.db
      .query("pathways")
      .withIndex("by_status", (q) => q.eq("status", "published"))
      .collect();
    return rows
      .filter((row) => isPublished(row))
      .sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false))
      .map((row) => ({ id: row.slug, name: row.name, about: row.about, titleDev: row.titleDev ?? "[Title, as approved]", tagline: row.tagline ?? "[Tagline, as approved]", featured: row.featured ?? false, ageRange: row.ageRange, ...(row.whatWeDo === undefined ? {} : { whatWeDo: row.whatWeDo }), ...(row.parentNote === undefined ? {} : { parentNote: row.parentNote }) }));
  },
});
export const parampara = query({
  args: {},
  returns: v.union(
    v.object({
      guru: V.paramparaFields.guru,
      lineage: V.paramparaFields.lineage,
      milestones: V.paramparaFields.milestones,
    }),
    v.null(),
  ),
  handler: async (ctx) => {
    await observeClock(ctx);
    const rows = await ctx.db
      .query("parampara")
      .withIndex("by_status", (q) => q.eq("status", "published"))
      .collect();
    for (const row of rows) {
      if (
        !isPublished(row) ||
        !row.sourceId ||
        !sourceApproved(await ctx.db.get(row.sourceId))
      )
        continue;
      return {
        guru: row.guru,
        lineage: row.lineage,
        milestones: row.milestones,
      };
    }
    return null;
  },
});
export const volunteerApply = mutation({
  args: {
    vibhagaId: v.string(),
    consent: v.boolean(),
    consentVersion: v.string(),
    message: v.string(),
    name: v.string(),
    phone: v.string(),
  },
  returns: v.id("volunteerApplications"),
  handler: async (ctx, args) => {
    await observeClock(ctx);
    const user = await requireConsentedUser(ctx);
    if (!args.consent)
      throw new ConvexError(
        "Consent is required before applying to volunteer.",
      );
    const vibhaga = await needPublished(ctx, "vibhagas", args.vibhagaId);
    const existing = await ctx.db
      .query("volunteerApplications")
      .withIndex("by_user_vibhaga", (q) =>
        q.eq("userId", user._id).eq("vibhagaId", vibhaga._id),
      )
      .unique();
    if (existing) return existing._id;
    const phone = args.phone.replace(/[\s()-]/g, "");
    if (!/^\+[1-9]\d{7,14}$/.test(phone)) throw new ConvexError("Enter a phone number with country code.");
    const id = await ctx.db.insert("volunteerApplications", {
      name: boundedText(args.name, "Name", 120),
      phone,
      userId: user._id,
      vibhagaId: vibhaga._id,
      consent: true,
      consentVersion: boundedText(args.consentVersion, "Consent version", 100),
      message: args.message.trim() ? boundedText(args.message, "Message") : "",
      createdAt: Date.now(),
    });
    await ctx.scheduler.runAfter(0, internal.alerts.formSubmitted, { form: `volunteer application (${vibhaga.name})`, name: args.name.trim(), id });
    return id;
  },
});

/** T-12: event owners can see confirmations; public events never expose names. */
export const eventRegistrations = query({
  args: { eventId: v.string() },
  returns: v.array(
    v.object({
      id: v.id("registrations"),
      userId: v.id("users"),
      displayName: v.string(),
      status: v.union(v.literal("registered"), v.literal("cancelled")),
    }),
  ),
  handler: async (ctx, { eventId }) => {
    await observeClock(ctx);
    const user = await requireUser(ctx);
    const event = await ctx.db
      .query("events")
      .withIndex("by_slug", (q) => q.eq("slug", eventId))
      .unique();
    const hub = event?.vibhagaId ? await ctx.db.get(event.vibhagaId) : null;
    if (
      !event ||
      (!user.staffRoles.includes("admin") &&
        event.ownerId !== user._id &&
        hub?.headId !== user._id)
    ) {
      throw new ConvexError("Only the event owner may view registrations.");
    }
    const rows = await ctx.db
      .query("registrations")
      .withIndex("by_event_status", (q) => q.eq("eventId", event._id))
      .collect();
    return Promise.all(
      rows.map(async (row) => {
        const profile = await ctx.db
          .query("profiles")
          .withIndex("by_user", (q) => q.eq("userId", row.userId))
          .unique();
        return {
          id: row._id,
          userId: row.userId,
          displayName: profile?.displayName ?? "",
          status: row.status,
        };
      }),
    );
  },
});

export const vibhaga = query({
  args: { id: v.string() },
  returns: v.union(v.object({ id: v.string(), name: v.string(), tagline: v.string(), photo: v.optional(V.photo), about: v.string(), vibhaga: v.string(), contribution: v.optional(v.string()) }), v.null()),
  handler: async (ctx, { id }) => {
    const row = await publishedBySlug(ctx, "vibhagas", id);
    return row ? { id: row.slug, name: row.name, tagline: row.tagline, ...(row.photo === undefined ? {} : { photo: row.photo }), about: row.about, vibhaga: row.vibhaga ?? "[Vibhāga, to confirm]", ...(row.contribution === undefined ? {} : { contribution: row.contribution }) } : null;
  },
});
export const pathway = query({
  args: { id: v.string() }, returns: v.union(V.programResult, v.null()),
  handler: async (ctx, { id }) => {
    const row = await publishedBySlug(ctx, "pathways", id);
    return row ? { id: row.slug, name: row.name, about: row.about, titleDev: row.titleDev ?? "[Title, as approved]", tagline: row.tagline ?? "[Tagline, as approved]", featured: row.featured ?? false, ageRange: row.ageRange, ...(row.whatWeDo === undefined ? {} : { whatWeDo: row.whatWeDo }), ...(row.parentNote === undefined ? {} : { parentNote: row.parentNote }) } : null;
  },
});
export const contactInfo = query({
  args: {}, returns: v.union(V.contactInfo, v.null()),
  handler: async ctx => (await publishedBySlug(ctx, "appSettings", "default"))?.contact ?? null,
});

/** The signed-in Bandhu's earlier registrations, so a form already sent is never offered again. */
export const myForms = query({
  args: {},
  returns: v.object({ programmeIds: v.array(v.string()), community: v.boolean() }),
  handler: async ctx => {
    const user = await getUser(ctx);
    if (!user) return { programmeIds: [], community: false };
    const rows = await ctx.db.query("sanghaForms").withIndex("by_user", q => q.eq("userId", user._id)).collect();
    return { programmeIds: rows.flatMap(r => r.tag === "sangha-programme" && r.programmeId ? [r.programmeId] : []), community: rows.some(r => r.tag === "sangha-community") };
  },
});

/**
 * Programme registration (NEW-03) and the community application (NEW-01), tagged `sangha-programme` or
 * `sangha-community`. Validated again here (R2-REG-02); a second submission for the same form returns the first.
 */
export const submitForm = mutation({
  args: { tag: v.union(v.literal("sangha-programme"), v.literal("sangha-community")), programmeId: v.optional(v.string()), form: V.sanghaForm, consent: v.boolean() },
  returns: v.id("sanghaForms"),
  handler: async (ctx, { tag, programmeId, form, consent }) => {
    const now = await observeClock(ctx);
    const user = await requireConsentedUser(ctx);
    if (!consent) throw new ConvexError("Consent to contact is required.");
    if (tag === "sangha-programme" && !programmeId) throw new ConvexError("Choose a programme.");
    const key = tag === "sangha-programme" ? programmeId : undefined;
    const existing = await ctx.db.query("sanghaForms").withIndex("by_user_tag_programme", q => q.eq("userId", user._id).eq("tag", tag).eq("programmeId", key)).first();
    if (existing) return existing._id;
    const fullName = form.fullName.trim(); const city = form.city.trim();
    if (fullName.length < 2 || fullName.length > 80) throw new ConvexError("Enter a name between 2 and 80 characters.");
    if (!city || city.length > 60) throw new ConvexError("Enter your city.");
    if (!Number.isInteger(form.age) || form.age < 1 || form.age > 120) throw new ConvexError("Enter an age between 1 and 120.");
    const digits = (value?: string) => (value ?? "").replace(/\D/g, "");
    const minor = form.age < 18;
    const mobile = digits(form.mobile); const guardianMobile = digits(form.guardianMobile); const guardianName = form.guardianName?.trim() ?? "";
    if (minor ? !guardianName || guardianMobile.length !== 10 : mobile.length !== 10) throw new ConvexError(minor ? "Enter a parent or guardian's name and 10-digit mobile." : "Enter a 10-digit mobile number.");
    const email = form.email?.trim();
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new ConvexError("Enter a valid email, or leave it blank.");
    const id = await ctx.db.insert("sanghaForms", {
      userId: user._id, tag, programmeId: key, fullName, age: form.age, city, consent: true, createdAt: now,
      ...(minor ? { guardianName, guardianMobile } : { mobile }), ...(email ? { email } : {}),
    });
    await ctx.scheduler.runAfter(0, internal.alerts.formSubmitted, { form: tag === "sangha-programme" ? `programme registration (${key})` : "community application", name: fullName, city, id });
    return id;
  },
});
