import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import * as V from "./lib/validators";
import * as V14 from "./lib/v14Validators";

export default defineSchema({
  yakshaQuestions: defineTable({ slug: v.string(), ...V14.yakshaFields, demo: v.optional(v.boolean()) }).index('by_slug', ['slug']).index('by_approved', ['approved']),
  yakshaAnswers: defineTable({ userId: v.id('users'), dayKey: v.string(), ...V14.yakshaState.fields }).index('by_user', ['userId']).index('by_user_day', ['userId', 'dayKey']),
  series: defineTable({ slug: v.string(), ...V14.seriesFields }).index('by_slug', ['slug']),
  seriesAccess: defineTable({ userId: v.id('users'), seriesId: v.id('series'), grantedAt: v.number() }).index('by_user', ['userId']).index('by_user_series', ['userId', 'seriesId']),
  practiceUnlocks: defineTable({ userId: v.id('users'), dhyanbhaari: v.boolean() }).index('by_user', ['userId']),
  meditationAccess: defineTable({
    userId: v.id("users"),
    /** "samatha-meditation" or "dhyanbhaari": the form this registration came from. Optional for rows made before tags. */
    tag: v.optional(V.formTag),
    practice: V.meditationPractice,
    status: V.meditationStatus,
    ...V.meditationRegistration.fields,
    createdAt: v.number(),
    updatedAt: v.number(),
    decidedBy: v.optional(v.id("users")),
    decidedAt: v.optional(v.number()),
  })
    .index("by_user", ["userId"])
    .index("by_user_practice", ["userId", "practice"])
    .index("by_practice_status", ["practice", "status"]),
  meditationAccessAudit: defineTable({
    userId: v.id("users"),
    practice: V.meditationPractice,
    actorId: v.id("users"),
    from: V.meditationStatus,
    to: V.meditationStatus,
    note: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_actor", ["actorId"]),
  /** Sangha programme registrations and community applications, tagged by form. */
  sanghaForms: defineTable({
    userId: v.id("users"),
    tag: V.formTag,
    programmeId: v.optional(v.string()),
    ...V.sanghaForm.fields,
    consent: v.literal(true),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_tag_programme", ["userId", "tag", "programmeId"])
    .index("by_tag", ["tag"]),
  reflectionNotes: defineTable({
    userId: v.id("users"),
    episodeId: v.id("episodes"),
    text: v.string(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_episode", ["userId", "episodeId"]),
  serverClock: defineTable({
    key: v.literal("clock"),
    updatedAt: v.number(),
  }).index("by_key", ["key"]),
  users: defineTable({
    clerkId: v.string(),
    tokenIdentifier: v.string(),
    phoneMasked: v.optional(v.string()),
    emailMasked: v.optional(v.string()),
    staffRoles: v.array(V.staffRole),
    createdAt: v.number(),
  })
    .index("by_token", ["tokenIdentifier"])
    .index("by_clerk", ["clerkId"]),
  profiles: defineTable({
    userId: v.id("users"),
    ageBand: v.optional(V.ageBand),
    guardianConsent: V.consent,
    displayName: v.optional(v.string()),
    /** Mobile in E.164, asked of adults after sign-in so the team can tell them about upcoming events. */
    phone: v.optional(v.string()),
    /** The sign-in account's own photo (Google), shown as the avatar. Never Clerk's generated default. */
    photoUrl: v.optional(v.string()),
    roles: v.optional(v.array(V.role)),
    language: v.optional(V.language),
    reminderTime: v.optional(v.union(v.string(), v.null())),
    gunaResult: v.optional(V14.gunaResult),
    gunaPrompt: v.optional(V14.gunaPrompt),
    // enrolled is deliberately derived from active, unexpired enrollments.
  }).index("by_user", ["userId"]),
  guardianConsents: defineTable({
    userId: v.id("users"),
    consentVersion: v.string(),
    evidenceRef: v.string(),
    recordedBy: v.optional(v.id("users")),
    grantedAt: v.number(),
  }).index("by_user", ["userId"]),
  guardianConsentRequests: defineTable({
    userId: v.id("users"),
    ageBand: V.ageBand,
    guardianPhone: v.string(),
    status: v.union(v.literal("pending"), v.literal("granted")),
  }).index("by_user", ["userId"]).index("by_status", ["status"]),
  notificationPrefs: defineTable({
    userId: v.id("users"),
    ...V.prefs.fields,
  }).index("by_user", ["userId"]),
  sources: defineTable({ ...V.editorialFields, ...V.sourceFields })
    .index("by_slug", ["slug"])
    .index("by_status", ["status"]),
  vakyams: defineTable({ ...V.editorialFields, ...V.vakyamFields, embedding: v.optional(v.array(v.number())), embeddingText: v.optional(v.string()) })
    .index("by_slug", ["slug"])
    .index("by_status", ["status"])
    .vectorIndex("by_embedding", { vectorField: "embedding", dimensions: 1536, filterFields: ["status"] })
    .index("by_status_date", ["status", "publishDate"])
    .index("by_status_theme", ["status", "theme"])
    .index("by_source", ["sourceId"]),
  practices: defineTable({ ...V.editorialFields, ...V.practiceFields })
    .index("by_slug", ["slug"])
    .index("by_status", ["status"])
    .index("by_source", ["sourceId"]),
  enrollments: defineTable({
    userId: v.id("users"),
    programId: v.string(),
    status: v.union(v.literal("active"), v.literal("revoked")),
    grantedBy: v.id("users"),
    expiry: v.optional(v.number()),
  })
    .index("by_user", ["userId"])
    .index("by_user_program", ["userId", "programId"]),
  enrollmentAudit: defineTable({
    userId: v.id("users"),
    enrollmentId: v.id("enrollments"),
    actorId: v.id("users"),
    action: v.union(v.literal("grant"), v.literal("revoke")),
    programId: v.string(),
    expiry: v.optional(v.number()),
    reason: v.string(),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_actor", ["actorId"]),
  mandalas: defineTable({
    userId: v.id("users"),
    practiceId: v.id("practices"),
    startDay: v.string(),
    cycleId: v.string(),
    status: v.union(
      v.literal("active"),
      v.literal("completed"),
      v.literal("expired"),
    ),
    rulesAcceptedAt: v.number(),
    rulesVersion: v.string(),
  })
    .index("by_user", ["userId"])
    .index("by_user_status", ["userId", "status"]),
  mandalaCompletions: defineTable({
    mandalaId: v.id("mandalas"),
    userId: v.id("users"),
    day: v.string(),
    createdAt: v.number(),
  })
    .index("by_mandala_day", ["mandalaId", "day"])
    .index("by_user", ["userId"]),
  mandalaAudit: defineTable({
    mandalaId: v.id("mandalas"),
    userId: v.id("users"),
    action: v.union(
      v.literal("start"),
      v.literal("complete"),
      v.literal("expire"),
    ),
    day: v.string(),
    timezone: v.string(),
    createdAt: v.number(),
    completionId: v.optional(v.id("mandalaCompletions")),
  })
    .index("by_user", ["userId"])
    .index("by_mandala", ["mandalaId"]),
  groupCounts: defineTable({
    cycleId: v.string(),
    day: v.string(),
    count: v.number(),
  })
    .index("by_cycle_day", ["cycleId", "day"])
    .index("by_day", ["day"]),
  seasons: defineTable({ ...V.editorialFields, ...V.seasonFields })
    .index("by_slug", ["slug"])
    .index("by_status", ["status"]),
  episodes: defineTable({ ...V.editorialFields, ...V.episodeFields })
    .index("by_slug", ["slug"])
    .index("by_status", ["status"])
    .index("by_season_status", ["seasonId", "status"])
    .index("by_source", ["sourceId"]),
  readingPositions: defineTable({
    userId: v.id("users"),
    episodeId: v.id("episodes"),
    progress: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_episode", ["userId", "episodeId"])
    .index("by_user_updated", ["userId", "updatedAt"]),
  events: defineTable({ ...V.editorialFields, ...V.eventFields })
    .index("by_slug", ["slug"])
    .index("by_status", ["status"])
    .index("by_status_start", ["status", "startsAt"])
    .index("by_vibhaga", ["vibhagaId"]),
  registrations: defineTable({
    userId: v.id("users"),
    eventId: v.id("events"),
    status: v.union(v.literal("registered"), v.literal("cancelled")),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_event", ["userId", "eventId"])
    .index("by_event_status", ["eventId", "status"]),
  vibhagas: defineTable({ ...V.editorialFields, ...V.vibhagaFields })
    .index("by_slug", ["slug"])
    .index("by_status", ["status"])
    .index("by_head", ["headId"]),
  pathways: defineTable({ ...V.editorialFields, ...V.pathwayFields })
    .index("by_slug", ["slug"])
    .index("by_status", ["status"]),
  parampara: defineTable({ ...V.editorialFields, ...V.paramparaFields })
    .index("by_slug", ["slug"])
    .index("by_status", ["status"])
    .index("by_source", ["sourceId"]),
  donationPurposes: defineTable({ ...V.editorialFields, ...V.purposeFields })
    .index("by_slug", ["slug"])
    .index("by_status", ["status"]),
  donations: defineTable({
    userId: v.optional(v.id("users")),
    amountPaise: v.number(),
    currency: v.literal("INR"),
    purposeId: v.id("donationPurposes"),
    status: v.union(
      v.literal("pending"),
      v.literal("success"),
      v.literal("failed"),
    ),
    providerRef: v.string(),
    receiptRef: v.optional(v.string()),
    createdAt: v.number(),
    clientRequestId: v.string(),
  })
    .index("by_user", ["userId"])
    .index("by_user_request", ["userId", "clientRequestId"])
    .index("by_provider", ["providerRef"]),
  contentReports: defineTable({
    userId: v.id("users"),
    contentId: v.string(),
    reason: v.string(),
    createdAt: v.number(),
    status: v.union(v.literal("open"), v.literal("resolved")),
  })
    .index("by_user", ["userId"])
    .index("by_status", ["status"]),
  /** Saved Vākyams and episodes, by their public slug. */
  savedItems: defineTable({
    userId: v.id("users"),
    kind: v.union(v.literal("vakyam"), v.literal("episode")),
    itemId: v.string(),
    savedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_item", ["userId", "kind", "itemId"]),
  savedVakyams: defineTable({
    userId: v.id("users"),
    vakyamId: v.id("vakyams"),
  })
    .index("by_user", ["userId"])
    .index("by_user_vakyam", ["userId", "vakyamId"]),
  volunteerApplications: defineTable({
    userId: v.id("users"),
    vibhagaId: v.id("vibhagas"),
    consent: v.boolean(),
    consentVersion: v.string(),
    message: v.string(),
    name: v.optional(v.string()),
    phone: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_vibhaga", ["userId", "vibhagaId"]),
  appSettings: defineTable({ ...V.editorialFields, ...V.settingsFields })
    .index("by_slug", ["slug"])
    .index("by_status", ["status"]),
  contentDrafts: defineTable({
    table: V.contentTable,
    slug: v.string(),
    payload: V.contentPayload,
    status: V.contentStatus,
    authorId: v.id("users"),
    editorIds: v.array(v.id("users")),
    reviewerId: v.optional(v.id("users")),
    publishAt: v.optional(v.number()),
    unpublishAt: v.optional(v.number()),
  }).index("by_content", ["table", "slug"]).index("by_table_status", ["table", "status"]),
  contentVersions: defineTable({
    table: V.contentTable,
    slug: v.string(),
    payload: V.contentPayload,
    authorId: v.id("users"),
    reviewerId: v.id("users"),
    editorIds: v.optional(v.array(v.id("users"))),
    approvedAt: v.number(),
  }).index("by_content", ["table", "slug"]),
});
