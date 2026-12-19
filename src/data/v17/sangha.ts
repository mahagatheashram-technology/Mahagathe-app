/**
 * v17 Sangha data contract (area D): registrations, programmes and enrolment, the weekly calendar,
 * monthly gift, gifts and receipts. Mock implementation only: it is a small in-memory store that makes the
 * whole flow work in Expo Go with zero keys. The backend thread mirrors these hooks in Convex (PRD v0.6 §5).
 *
 * Query hooks return `undefined` while loading and `null` for "none". The mock never loads.
 */
import { useCallback, useMemo, useSyncExternalStore } from 'react';

import { useClock } from '../clock';
import * as fx from '../fixtures';
import * as WebBrowser from 'expo-web-browser';
import { useDonationStatus, useEvents, useMySanghaForms, usePayDonation, useSubmitSanghaForm } from '../hooks';
import type { AppPhotoKey, EventItem, SanghaFormInput } from '../types';

// ───────────────────────────── Types ─────────────────────────────

export type RegistrationStatus = 'none' | 'going';
export type RegistrationInput = { name: string; party: number; children: number[]; note: string };
export type Registration = RegistrationInput & { registeredAt: string };

export type Programme = {
  id: string; name: string; titleDev: string; mark: string; line: string; tagline: string; ageRange?: string;
  /** 'member' programmes are joined and left; 'enrol' programmes enrol a child through a parent. */
  kind: 'member' | 'enrol'; heroPhoto?: AppPhotoKey;
  /** Delivered copy from the pathway fixture: "What is it?", "What we do" and the parent note. */
  about?: string; whatWeDo?: string; parentNote?: string;
};

export type FeeState = 'none' | 'unpaid' | 'paid';
export type EnrolDraft = {
  childName: string; birthYear: string; parentName: string; relationship: string; consent: boolean;
  email: string; notes: string;
};
export type Enrolment = Omit<EnrolDraft, 'consent'> & { enrolledAt: string; paidAt?: string };

export type ComingUpItem = {
  /** Stable per occurrence: `${key}:${yyyy-mm-dd}` for weekly classes, the event id for events. */
  id: string; kind: 'class' | 'event'; title: string; startsAt: string; meta: string; timeLabel: string;
  /** Where the row leads. Weekly classes open the "You're going" sheet instead. */
  eventId?: string; programmeId?: string; place: string; going: boolean;
};

export type GiveInput = { amount: number; causeId: string; repeat: boolean; pan?: string; app?: string };
export type GiveOutcome = {
  /** 'pending': paid through Razorpay but not confirmed yet. */
  id: string; status: 'success' | 'failed' | 'pending'; amount: number; causeId: string; causeName: string; repeat: boolean;
  date: string; ref: string; upiRef?: string; panLast4?: string; nextDate?: string; dayOfMonth?: number;
};
export type Gift = {
  amount: number; causeId: string; causeName: string; dayOfMonth: number;
  /** yyyy-mm-dd of the next gift. */
  nextDate: string; skipped: boolean; has80G: boolean; since: string;
};
export type Receipt = {
  id: string; title: string; amount: number; date: string; ref: string; causeName: string; repeat: boolean;
  has80G: boolean; panLast4?: string;
};
export type ReceiptGroup = { label: string; total: number; items: Receipt[] };

// ───────────────────────────── Store ─────────────────────────────

type State = {
  registrations: Record<string, Registration>;
  going: Record<string, boolean>;
  members: Record<string, boolean>;
  enrolments: Record<string, Enrolment>;
  drafts: Record<string, EnrolDraft>;
  gift: Gift | null;
  receipts: Receipt[];
  outcomes: Record<string, GiveOutcome>;
  lastGive: GiveInput | null;
  /** NEW-03 programme registrations and the NEW-01 community application, by submission time. */
  programmeForms: Record<string, string>;
  communityForm: string | null;
};

const DAY = 86_400_000;
const IST = 330 * 60_000;
const demo = process.env.EXPO_PUBLIC_MG_DEMO === '1';
const emptyDraft: EnrolDraft = { childName: '', birthYear: '', parentName: '', relationship: '', consent: false, email: '', notes: '' };

const demoReceipts: Receipt[] = [
  { id: 'rc-2', title: 'Bhandara, monthly', amount: 1001, date: '2026-11-18T14:22:00.000Z', ref: 'MGF-2026-11-04817', causeName: 'Bhandara', repeat: true, has80G: true, panLast4: '234K' },
  { id: 'rc-1', title: 'Adhyaya', amount: 501, date: '2026-10-02T09:00:00.000Z', ref: 'MGF-2026-10-02231', causeName: 'Adhyaya', repeat: false, has80G: false },
];
let state: State = {
  registrations: {}, going: {}, members: {},
  enrolments: {}, drafts: {}, outcomes: {}, lastGive: null, programmeForms: {}, communityForm: null,
  gift: demo ? { amount: 1001, causeId: 'bhandara', causeName: 'Bhandara', dayOfMonth: 18, nextDate: '2026-12-18', skipped: false, has80G: true, since: '2026-11-18' } : null,
  receipts: demo ? demoReceipts : [],
};
const listeners = new Set<() => void>();
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
const getState = () => state;
function update(patch: (s: State) => Partial<State>) { state = { ...state, ...patch(state) }; listeners.forEach(l => l()); }
const useStore = () => useSyncExternalStore(subscribe, getState, getState);
const pause = (ms = 350) => new Promise<void>(r => setTimeout(r, ms));

/** Next occurrence (UTC ISO) of a weekday (0 = Sunday) at hh:mm India time, strictly after `now`. */
function nextWeekly(now: number, weekday: number, hour: number, minute: number, weeksAhead = 0): string {
  const ist = new Date(now + IST);
  const today = Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate(), hour, minute) - IST;
  let t = today + ((weekday - ist.getUTCDay() + 7) % 7) * DAY;
  if (t <= now) t += 7 * DAY;
  return new Date(t + weeksAhead * 7 * DAY).toISOString();
}
const istKey = (iso: string) => new Date(Date.parse(iso) + IST).toISOString().slice(0, 10);

// ───────────────────────────── Registration ─────────────────────────────

/** T-12 for v17: register a party for an event, with children's ages. Callers send guests to `/sign-in` first. */
export function useRegistration(eventId: string | undefined) {
  const s = useStore();
  const entry = eventId ? s.registrations[eventId] : undefined;
  const register = useCallback(async (input: RegistrationInput) => {
    if (!eventId) return;
    await pause();
    update(st => ({ registrations: { ...st.registrations, [eventId]: { ...input, registeredAt: new Date().toISOString() } } }));
  }, [eventId]);
  const cancel = useCallback(async () => {
    if (!eventId) return;
    await pause();
    update(st => { const { [eventId]: _removed, ...rest } = st.registrations; return { registrations: rest }; });
  }, [eventId]);
  return {
    status: (entry ? 'going' : 'none') as RegistrationStatus,
    party: entry?.party ?? 0, children: entry?.children ?? [], note: entry?.note ?? '', name: entry?.name ?? '',
    register, cancel,
  };
}

// ───────────────────────────── Programmes and enrolment ─────────────────────────────

const programmeMeta: Record<string, Pick<Programme, 'mark' | 'line' | 'kind' | 'heroPhoto'>> = {
  // PRG-01 / D06: no age shown; any eligibility rule stays with the team.
  yuva: { mark: 'युवा', line: 'For young people.', kind: 'member', heroPhoto: 'yuva' },
  bala: { mark: 'बाल', line: 'For children.', kind: 'enrol', heroPhoto: 'bala' },
  dhyanodaya: { mark: 'ध्यान', line: 'Meditation classes', kind: 'member', heroPhoto: 'dhyanodaya' },
};
const programmeAlias: Record<string, string> = { 'yuva-chetana': 'yuva', 'bala-chetana': 'bala' };
export const programmeKey = (id: string | undefined) => (id ? programmeAlias[id] ?? id : '');
const programmes: Programme[] = fx.pathways.filter(p => programmeMeta[p.id]).map(p => ({
  id: p.id, name: p.name, titleDev: p.titleDev, tagline: p.tagline, ageRange: p.ageRange, about: p.about, whatWeDo: p.whatWeDo, parentNote: p.parentNote, ...programmeMeta[p.id],
}));

export function useProgrammes(): Programme[] { return programmes; }
/** null = unknown id. Accepts `yuva-chetana` / `bala-chetana` as well as `yuva` / `bala`. */
export function useProgramme(id: string | undefined): Programme | null {
  return useMemo(() => programmes.find(p => p.id === programmeKey(id)) ?? null, [id]);
}

export function useEnrolment(programmeId: string | undefined) {
  const s = useStore();
  const key = programmeKey(programmeId);
  const enrolment = s.enrolments[key] ?? null;
  const draft = s.drafts[key] ?? emptyDraft;
  const setDraft = useCallback((patch: Partial<EnrolDraft>) => update(st => ({ drafts: { ...st.drafts, [key]: { ...(st.drafts[key] ?? emptyDraft), ...patch } } })), [key]);
  const enrol = useCallback(async () => {
    await pause();
    update(st => {
      const { consent: _consent, ...d } = st.drafts[key] ?? emptyDraft;
      return { enrolments: { ...st.enrolments, [key]: { ...d, enrolledAt: new Date().toISOString() } }, drafts: { ...st.drafts, [key]: emptyDraft } };
    });
  }, [key]);
  const markFeePaid = useCallback(async () => {
    await pause();
    update(st => st.enrolments[key] ? { enrolments: { ...st.enrolments, [key]: { ...st.enrolments[key], paidAt: new Date().toISOString() } } } : {});
  }, [key]);
  const cancel = useCallback(async () => {
    await pause();
    update(st => { const { [key]: _removed, ...rest } = st.enrolments; return { enrolments: rest }; });
  }, [key]);
  const setMember = useCallback(async (member: boolean) => {
    await pause(200);
    update(st => ({ members: { ...st.members, [key]: member } }));
  }, [key]);
  return {
    member: !!s.members[key], join: useCallback(() => setMember(true), [setMember]), leave: useCallback(() => setMember(false), [setMember]),
    enrolment, enrolled: !!enrolment,
    /** 'none' when nothing is owed (not enrolled); the fee amount is still to come from the team. */
    feeState: (!enrolment ? 'none' : enrolment.paidAt ? 'paid' : 'unpaid') as FeeState,
    draft, setDraft, enrol, markFeePaid, cancel,
  };
}

// ───────────────────────────── Calendar ─────────────────────────────

/** S-EVENT (confirmed): no default anniversary or weekly classes. Only actual events are listed. */
const weekly: readonly { key: string; title: string; weekday: number; hour: number; minute: number; timeLabel: string; meta: string; place: string; programmeId?: string }[] = [];

/** The gathering the Sangha tab leads with: the nearest event that has a photograph. */
export function useNextGathering(): EventItem | null | undefined {
  const events = useEvents();
  return events === undefined ? undefined : events.find(e => e.imageKey) ?? events[0] ?? null;
}

/** Weekly classes and upcoming events, soonest first. `weeks` = how far ahead to list classes. */
export function useCalendarItems(weeks = 1, exclude?: string): ComingUpItem[] {
  const now = useClock();
  const s = useStore();
  const events = useEvents();
  return useMemo(() => {
    const items: ComingUpItem[] = [];
    for (const w of weekly) for (let i = 0; i < weeks; i++) {
      const startsAt = nextWeekly(now, w.weekday, w.hour, w.minute, i);
      const id = `${w.key}:${istKey(startsAt)}`;
      items.push({ id, kind: 'class', title: w.title, startsAt, meta: w.meta, timeLabel: w.timeLabel, place: w.place, programmeId: w.programmeId, going: !!s.going[id] });
    }
    for (const e of events ?? []) if (e.id !== exclude) items.push({
      id: e.id, kind: 'event', title: e.title, startsAt: e.startsAt, meta: `${e.timeLabel.replace(/\s*IST$/i, '')} · ${e.place}`, timeLabel: e.timeLabel.replace(/\s*IST$/i, ''), place: e.place, eventId: e.id, going: !!s.registrations[e.id],
    });
    return items.sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  }, [now, weeks, exclude, events, s.going, s.registrations]);
}

/** Sangha tab "Coming up": the next gathering is excluded because it has its own card. */
export function useComingUp(limit = 4): ComingUpItem[] {
  const featured = useNextGathering();
  const items = useCalendarItems(1, featured?.id);
  return useMemo(() => items.slice(0, limit), [items, limit]);
}

/** "I'm coming" / "Can't make it" for one weekly class occurrence. */
export function useClassGoing() {
  const s = useStore();
  const set = useCallback(async (id: string, going: boolean) => {
    await pause(200);
    update(st => ({ going: { ...st.going, [id]: going } }));
  }, []);
  return { isGoing: (id: string) => !!s.going[id], set };
}

// ───────────────────────────── Registration and community forms ─────────────────────────────

/**
 * NEW-01 / NEW-03 form fields (new copy for review): full name, age, mobile, email, city, parent or guardian
 * details where applicable, and consent to contact. Mock: kept in memory only. Real: Mahagathe Forms or the
 * app backend (PRG, PRG-FIELDS pending). Submitting never grants membership (NEW-01.05).
 */
export type ContactForm = {
  fullName: string; age: string; mobile: string; email: string; city: string;
  guardianName?: string; guardianMobile?: string; consent: boolean;
};
export const emptyContactForm: ContactForm = { fullName: '', age: '', mobile: '', email: '', city: '', guardianName: '', guardianMobile: '', consent: false };

/** The form as the server takes it: age as a number, and either the Bandhu's mobile or a guardian's. */
const toInput = (form: ContactForm): SanghaFormInput => ({
  fullName: form.fullName, age: Number(form.age), city: form.city,
  ...(form.mobile ? { mobile: form.mobile } : {}), ...(form.email ? { email: form.email } : {}),
  ...(form.guardianName ? { guardianName: form.guardianName } : {}), ...(form.guardianMobile ? { guardianMobile: form.guardianMobile } : {}),
});

/** Tagged `sangha-programme` on the server. */
export function useProgrammeRegistration(programmeId: string | undefined) {
  const s = useStore();
  const key = programmeKey(programmeId);
  const send = useSubmitSanghaForm(); const earlier = useMySanghaForms();
  const submit = useCallback(async (form: ContactForm) => {
    await send('sangha-programme', toInput(form), key);
    update(st => ({ programmeForms: { ...st.programmeForms, [key]: new Date().toISOString() } }));
  }, [key, send]);
  // Signed in, the account remembers it, so a registration is never offered twice after a restart.
  return { submitted: !!s.programmeForms[key] || !!earlier?.programmeIds.includes(key), submit };
}

/** Tagged `sangha-community` on the server. */
export function useCommunityApplication() {
  const s = useStore();
  const send = useSubmitSanghaForm(); const earlier = useMySanghaForms();
  const submit = useCallback(async (form: ContactForm) => {
    await send('sangha-community', toInput(form));
    update(() => ({ communityForm: new Date().toISOString() }));
  }, [send]);
  return { submitted: !!s.communityForm || !!earlier?.community, submit };
}

// ───────────────────────────── Gifts, monthly gift, receipts ─────────────────────────────

const pad = (n: number) => String(n).padStart(2, '0');
const nextMonthDate = (from: Date, day: number) => {
  const y = from.getUTCMonth() === 11 ? from.getUTCFullYear() + 1 : from.getUTCFullYear();
  return `${y}-${pad(((from.getUTCMonth() + 1) % 12) + 1)}-${pad(day)}`;
};
const causeName = (id: string) => fx.donationPurposes.find(p => p.id === id)?.name ?? '';

/** Pay a gift. Mock: the UPI app "approves" after a short pause; `fail` simulates a payment that did not go through. */
/** The page Razorpay returns to after paying (see convex/http.ts). */
const PAYMENT_RETURN = 'mahagathe://give/result';
const receiptFor = (outcome: GiveOutcome, input: GiveInput): Receipt => ({ id: outcome.id, title: outcome.causeName, amount: input.amount, date: outcome.date, ref: outcome.ref, causeName: outcome.causeName,
  repeat: false, has80G: !!input.pan, panLast4: outcome.panLast4 });

export function useGive() {
  const s = useStore();
  const pay = usePayDonation();
  const give = useCallback(async (input: GiveInput, opts?: { fail?: boolean }): Promise<GiveOutcome> => {
    if (pay) {
      // Live: a one-time gift through a Razorpay payment page. Monthly giving is not offered yet.
      if (input.repeat) throw new Error('Monthly giving is coming soon.');
      const { donationId, url } = await pay.start({ amount: input.amount, causeId: input.causeId });
      await WebBrowser.openAuthSessionAsync(url, PAYMENT_RETURN);
      const status = await pay.check(donationId).catch(() => 'pending' as const);
      const outcome: GiveOutcome = { id: donationId, status, amount: input.amount, causeId: input.causeId, causeName: causeName(input.causeId), repeat: false,
        date: new Date().toISOString(), ref: `MGF-${donationId.slice(-8).toUpperCase()}` };
      update(st => ({ outcomes: { ...st.outcomes, [outcome.id]: outcome }, lastGive: input, ...(status === 'success' ? { receipts: [receiptFor(outcome, input), ...st.receipts] } : {}) }));
      return outcome;
    }
    await pause(900);
    const ist = new Date(Date.now() + IST);
    const ref = `MGF-${ist.getUTCFullYear()}-${pad(ist.getUTCMonth() + 1)}-${String(Math.floor(Math.random() * 90000) + 10000)}`;
    const day = Math.min(ist.getUTCDate(), 28);
    const name = causeName(input.causeId);
    const outcome: GiveOutcome = {
      id: `give-${Date.now()}`, status: opts?.fail ? 'failed' : 'success', amount: input.amount, causeId: input.causeId, causeName: name,
      repeat: input.repeat, date: new Date().toISOString(), ref,
      panLast4: input.pan ? input.pan.slice(-4) : undefined, dayOfMonth: input.repeat ? day : undefined,
      nextDate: input.repeat ? nextMonthDate(ist, day) : undefined,
    };
    update(st => {
      const next: Partial<State> = { outcomes: { ...st.outcomes, [outcome.id]: outcome }, lastGive: input };
      if (outcome.status === 'success') {
        next.receipts = [{ id: outcome.id, title: input.repeat ? `${name}, monthly` : name, amount: input.amount, date: outcome.date, ref, causeName: name,
          repeat: input.repeat, has80G: !!input.pan, panLast4: outcome.panLast4 }, ...st.receipts];
        if (input.repeat) next.gift = { amount: input.amount, causeId: input.causeId, causeName: name, dayOfMonth: day, nextDate: outcome.nextDate!, skipped: false,
          has80G: !!input.pan, since: outcome.date.slice(0, 10) };
      }
      return next;
    });
    return outcome;
  }, [pay]);
  return { give, lastInput: s.lastGive };
}

/** null = not found. */
export function useGiveOutcome(id: string | undefined): GiveOutcome | null | undefined {
  const s = useStore();
  const server = useDonationStatus(id);
  const local = id ? s.outcomes[id] : undefined;
  // Live: the server's status wins, so a webhook or a later check moves "pending" on by itself.
  if (server) return { ...(local ?? { id: server.id, amount: server.amount, causeId: '', causeName: server.purposeName, repeat: false, date: new Date().toISOString(), ref: `MGF-${server.id.slice(-8).toUpperCase()}` }), status: server.status };
  if (local) return local;
  return server === undefined && isServerId(id) ? undefined : null;
}
/** A Razorpay donation id (not a mock `give-…` id) may still be loading from the server. */
const isServerId = (id: string | undefined) => !!id && !id.startsWith('give-');

/** The monthly gift. `gift` is null when the person has none. */
export function useGift() {
  const s = useStore();
  const history = useMemo(() => s.receipts.filter(r => r.repeat), [s.receipts]);
  const change = useCallback(async (patch: { amount?: number; causeId?: string }) => {
    await pause(250);
    update(st => st.gift ? { gift: { ...st.gift, ...(patch.amount ? { amount: patch.amount } : null), ...(patch.causeId ? { causeId: patch.causeId, causeName: causeName(patch.causeId) } : null) } } : {});
  }, []);
  const setSkipNext = useCallback(async (skipped: boolean) => {
    await pause(200);
    update(st => st.gift ? { gift: { ...st.gift, skipped } } : {});
  }, []);
  const stop = useCallback(async () => { await pause(); update(() => ({ gift: null })); }, []);
  return { gift: s.gift, history, change, setSkipNext, stop };
}

/** Receipts grouped by India financial year (April to March), newest first. */
export function useReceipts() {
  const s = useStore();
  const groups = useMemo<ReceiptGroup[]>(() => {
    const map = new Map<string, Receipt[]>();
    for (const r of [...s.receipts].sort((a, b) => b.date.localeCompare(a.date))) {
      const ist = new Date(Date.parse(r.date) + IST); const start = ist.getUTCMonth() >= 3 ? ist.getUTCFullYear() : ist.getUTCFullYear() - 1;
      const label = `${start}–${String(start + 1).slice(2)}`;
      map.set(label, [...(map.get(label) ?? []), r]);
    }
    return [...map].map(([label, items]) => ({ label, items, total: items.reduce((n, r) => n + r.amount, 0) }));
  }, [s.receipts]);
  /**
   * Mock: returns the receipt rows so the screen can save a sample receipt file (one receipt, or a whole
   * financial year when no id is given). Real: a verified receipt from the payment provider (S57.04: only after
   * verified payment and receipt creation).
   */
  const download = useCallback(async (id?: string): Promise<{ ok: boolean; receipts: Receipt[] }> => {
    await pause(250);
    const all = [...getState().receipts].sort((a, b) => b.date.localeCompare(a.date));
    const picked = id ? all.filter(r => r.id === id) : all;
    return { ok: picked.length > 0, receipts: picked };
  }, []);
  return { receipts: s.receipts, groups, download };
}
