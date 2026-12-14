import { ConvexError } from "convex/values";
import type { AgeBand, MandalaDayState } from "../../src/data/types";

/** D-23 provisional rules: forty sittings, at most one per server IST day, no expiry. */
export const MANDALA_TIMEZONE = "Asia/Kolkata";
export const MANDALA_RULES_VERSION = "provisional-sittings-ist-v2";
export const MANDALA_LENGTH = 40;

export function dayKey(timestamp: number, tz = MANDALA_TIMEZONE): string {
  // The production rule uses one fixed UTC+05:30 zone. This path also avoids
  // depending on host ICU data for the server's authoritative Mandala day.
  if (tz === MANDALA_TIMEZONE) {
    return new Date(timestamp + 330 * 60_000).toISOString().slice(0, 10);
  }
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(timestamp));
  const part = (type: string) => parts.find((p) => p.type === type)!.value;
  return `${part("year")}-${part("month")}-${part("day")}`;
}

export function isMinor(band: AgeBand | undefined | null): boolean {
  return band === "under13" || band === "13-17";
}

export function canStorePersonalData(
  band: AgeBand | undefined | null,
  granted: boolean,
): boolean {
  return band != null && (!isMinor(band) || granted);
}

export function canApprove(
  authorId: string | undefined,
  reviewerId: string,
): boolean {
  return authorId !== undefined && authorId !== reviewerId;
}

export function canAccessPractice(
  access: "free" | "enrolled",
  enrolled: boolean,
): boolean {
  return access === "free" || enrolled;
}

export function normaliseForSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** The API accepts rupees; storage and provider interfaces use integer paise. */
export function validateDonation(amount: number, currency: string): number {
  if (currency !== "INR") {
    throw new ConvexError(
      "Foreign-currency donations are unavailable until FCRA registration is confirmed. Use INR.",
    );
  }
  const paise = Math.round(amount * 100);
  if (
    !Number.isFinite(amount) ||
    amount <= 0 ||
    !Number.isSafeInteger(paise) ||
    paise <= 0 ||
    paise > 100_000_000 ||
    Math.abs(paise / 100 - amount) > 1e-8
  ) {
    throw new ConvexError(
      "Amount must be positive, at most INR 1,000,000, with at most two decimal places.",
    );
  }
  return paise;
}

export function dayOffset(start: string, day: string): number {
  return Math.floor(
    (Date.parse(`${day}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) /
      86_400_000,
  );
}

/** The single policy boundary for D-23 (confirmed, delivery 06): 40 consecutive days, one lamp per
 * completed day, repeat sittings add nothing, and a missed day starts the Mandala again at Day 1.
 * All callers pass authoritative IST day keys. Once 40 consecutive days are reached the Mandala stays complete.
 */
export function mandalaRule(
  start: string,
  today: string,
  completions: readonly string[],
  countedTodayElsewhere = false,
) {
  const days = [...new Set(completions.filter((day) => day >= start && day <= today))].sort();
  let run = 0;
  let previous: string | null = null;
  let complete = false;
  for (const day of days) {
    run = previous !== null && dayOffset(previous, day) === 1 ? run + 1 : 1;
    previous = day;
    if (run >= MANDALA_LENGTH) { complete = true; break; }
  }
  const todayComplete = days.includes(today);
  // The current run survives only if its last day is today or yesterday; otherwise a day was missed.
  const alive = previous !== null && dayOffset(previous, today) <= 1;
  const sittingsDone = complete ? MANDALA_LENGTH : alive ? run : 0;
  const decision = todayComplete
    ? "existing"
    : today < start
      ? "beforeStart"
      : complete
        ? "complete"
        : countedTodayElsewhere
          ? "dailyLimit"
          : "insert";
  return { sittingsDone, todayComplete, complete, decision } as const;
}

export function mandalaProgress(
  start: string,
  today: string,
  completions: readonly string[],
) {
  const completed = new Set(completions);
  const progress = mandalaRule(start, today, completions);
  const offset = dayOffset(start, today);
  const days: MandalaDayState[] = Array.from(
    { length: MANDALA_LENGTH },
    (_, i) => {
      const day = new Date(Date.parse(`${start}T00:00:00Z`) + i * 86_400_000)
        .toISOString()
        .slice(0, 10);
      if (completed.has(day)) return "sat";
      return i < offset ? "missed" : i === offset ? "today" : "future";
    },
  );
  let streak = 0;
  let i = Math.min(offset, MANDALA_LENGTH - 1);
  if (days[i] === "today") i -= 1;
  for (; i >= 0 && days[i] === "sat"; i -= 1) streak += 1;
  return {
    currentDay: Math.min(MANDALA_LENGTH, Math.max(1, offset + 1)),
    days,
    daysSat: progress.sittingsDone,
    sittingsDone: progress.sittingsDone,
    streak,
    todayComplete: progress.todayComplete,
  };
}

export function boundedText(value: string, label: string, max = 2000): string {
  const text = value.trim();
  if (!text || text.length > max)
    throw new ConvexError(`${label} must contain 1–${max} characters.`);
  return text;
}

/** Reject impossible dates as well as malformed strings. */
export function isDayKey(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = Date.parse(`${value}T00:00:00Z`);
  return (
    Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value
  );
}

/** MHB-09 / MHB-10 / ACC-05: Explorers (no account) may read the first three episodes of the first parva. */
export const EXPLORER_EPISODE_LIMIT = 3;
export function explorerMayRead(seasonNumber: number, episodeNumber: number): boolean {
  return seasonNumber === 1 && episodeNumber <= EXPLORER_EPISODE_LIMIT;
}

// ───────────────────────────── Round 2: registration forms ─────────────────────────────

/** R2-REG-02: one field's problem, or null when it is valid. Shared by the form (to enable Register) and the server. */
export type RegistrationField = "name" | "phone" | "email" | "city";
export type RegistrationInput = { name: string; phone: string; email?: string; city: string };
export type RegistrationErrors = Partial<Record<RegistrationField, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** Digits only, keeping a leading +. Accepts Indian 10-digit numbers and international numbers of 8–15 digits. */
export function normalisePhone(value: string): string {
  const trimmed = value.trim();
  const digits = trimmed.replace(/\D/g, "");
  return (trimmed.startsWith("+") ? "+" : "") + digits;
}
export function registrationErrors(input: RegistrationInput): RegistrationErrors {
  const errors: RegistrationErrors = {};
  const name = input.name.trim();
  if (!name) errors.name = "Enter your name.";
  else if (name.length < 2 || name.length > 80) errors.name = "Enter a name between 2 and 80 characters.";
  const digits = normalisePhone(input.phone).replace("+", "");
  if (!input.phone.trim()) errors.phone = "Enter your phone number.";
  else if (digits.length < 8 || digits.length > 15) errors.phone = "Enter a phone number we can call.";
  const email = input.email?.trim() ?? "";
  if (email && (!EMAIL.test(email) || email.length > 120)) errors.email = "Enter a valid email, or leave it blank.";
  const city = input.city.trim();
  if (!city) errors.city = "Enter your city.";
  else if (city.length > 60) errors.city = "Enter a shorter city name.";
  return errors;
}
export const registrationValid = (input: RegistrationInput) => Object.keys(registrationErrors(input)).length === 0;
/** The trimmed values the server stores. Throws with the first problem. */
export function cleanRegistration(input: RegistrationInput): { name: string; phone: string; email?: string; city: string } {
  const errors = registrationErrors(input);
  const first = Object.values(errors)[0];
  if (first) throw new Error(first);
  const email = input.email?.trim();
  return { name: input.name.trim(), phone: normalisePhone(input.phone), ...(email ? { email } : {}), city: input.city.trim() };
}

// ───────────────────────────── Round 2: meditation access ─────────────────────────────

export type MeditationPractice = "samatha" | "dhyanbhaari";
export type MeditationStatus = "none" | "registered" | "attendancePending" | "awaitingApproval" | "approved";
/** R2-MED: staff may move a Bandhu to any later state, or back (for corrections). `none` withdraws the registration. */
export const MEDITATION_STATUSES: readonly MeditationStatus[] = ["none", "registered", "attendancePending", "awaitingApproval", "approved"];
