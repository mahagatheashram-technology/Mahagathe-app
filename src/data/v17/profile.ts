/**
 * v17 Profile, settings and account contract (PRD v0.6 §5), mock implementation.
 * Built on the existing session/profile/mandala/guna hooks so the live backend switch in hooks.ts
 * still applies to everything they read. Reminder times and the guest name are device-local here;
 * the backend thread mirrors them in Convex.
 */
import { useCallback, useMemo, useSyncExternalStore } from 'react';

import { useAccountActions, useContinueReading, useEvents, useGunaResult, useMandala, useProfile, useSeasons, useSession, useUpdateProfile } from '../hooks';
import { AGE_BANDS, type AgeBand, type Guna } from '../types';

// ───────────────────────────── Small formatting helpers ─────────────────────────────

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const IST_OFFSET_MS = 5.5 * 3600 * 1000;
const istParts = (iso: string) => {
  const d = new Date(Date.parse(iso) + IST_OFFSET_MS);
  return { weekday: WEEKDAYS[d.getUTCDay()], day: d.getUTCDate(), month: MONTHS[d.getUTCMonth()] };
};
/** "1001" → "1,001", "125000" → "1,25,000" (Indian grouping). */
export const formatRupees = (amount: number) => `₹${Math.round(amount).toString().replace(/\B(?=(\d\d)+\d$)/g, ',')}`;
/** "06:00" → "6:00 AM". */
export function formatReminderTime(time: string): string {
  const [h, m] = time.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
}
export const ageBandLabel = (band: AgeBand | null | undefined) => AGE_BANDS.find(b => b.value === band)?.label ?? null;

// ───────────────────────────── Identity ─────────────────────────────

export type ProfileIdentity = {
  name: string;
  /** Masked phone for a signed-in account; null for a guest ("On this phone only"). */
  phone: string | null;
  /** First letter of the name, for the avatar. */
  initial: string;
  ageBand: AgeBand | null;
  ageBandLabel: string | null;
  signedIn: boolean;
  /** Saves the name to the account, or to this phone for a guest. */
  setName: (name: string) => Promise<void>;
};

let guestName = '';
const guestListeners = new Set<() => void>();
const subscribeGuest = (l: () => void) => { guestListeners.add(l); return () => { guestListeners.delete(l); }; };
const getGuestName = () => guestName;

/** undefined while the session is loading. */
export function useProfileIdentity(): ProfileIdentity | undefined {
  const session = useSession();
  const profile = useProfile();
  const local = useSyncExternalStore(subscribeGuest, getGuestName, getGuestName);
  const update = useUpdateProfile();
  const signedIn = session.status === 'signedIn' && !!profile;
  const setName = useCallback(async (name: string) => {
    const clean = name.trim().slice(0, 80);
    if (signedIn) await update({ displayName: clean });
    else { guestName = clean; guestListeners.forEach(l => l()); }
  }, [signedIn, update]);
  return useMemo(() => {
    if (session.status === 'loading' || (session.status === 'signedIn' && profile === undefined)) return undefined;
    const name = ((signedIn ? profile?.displayName : local) ?? '').trim() || 'Friend';
    const ageBand = signedIn ? profile?.ageBand ?? null : null;
    return { name, phone: signedIn ? profile?.phoneMasked ?? null : null, initial: name.slice(0, 1).toUpperCase(), ageBand, ageBandLabel: ageBandLabel(ageBand), signedIn, setName };
  }, [session.status, signedIn, profile, local, setName]);
}

// ───────────────────────────── Your part in Mahagathe ─────────────────────────────

export type Involvement = {
  /** Always present: 0 lit means "No lamps lit yet". */
  practice: { title: string | null; lit: number; total: 40 };
  reading: { episodeId: string; title: string; mark: string; number: number; total: number } | null;
  /** Vibhāga and start month are unknown until the content team supplies them: render Slots. */
  seva: { vibhaga: string | null; since: string | null } | null;
  /** Monthly gift. Mock fixture until the Give area's gift contract exists. */
  dana: { amount: number; purpose: string | null; last: string | null; next: string | null } | null;
  membership: { programmeId: string; name: string; mark: string; status: string } | null;
  guna: { name: string; takenOn: string } | null;
};
const gunaName: Record<Guna, string> = { sattva: 'Sattva', rajas: 'Rajas', tamas: 'Tamas' };

/** undefined while loading. Account-only rows appear only for a signed-in account. */
export function useInvolvement(): Involvement | undefined {
  const { status } = useSession();
  const mandala = useMandala();
  const reading = useContinueReading();
  const seasons = useSeasons();
  const guna = useGunaResult();
  return useMemo(() => {
    if (mandala === undefined || guna === undefined || reading === undefined || seasons === undefined) return undefined;
    const signedIn = status === 'signedIn';
    const season = seasons.find(s => s.id === reading?.episode.seasonId);
    const taken = guna ? istParts(new Date(guna.takenAt).toISOString()) : null;
    return {
      practice: { title: mandala?.practiceTitle ?? null, lit: mandala?.sittingsDone ?? 0, total: 40 },
      reading: signedIn && reading && season ? { episodeId: reading.episode.id, title: reading.episode.title, mark: season.devanagari, number: reading.episode.number, total: season.episodeCount } : null,
      seva: signedIn ? { vibhaga: null, since: null } : null,
      dana: signedIn ? { amount: 1001, purpose: 'Bhaṇḍāra', last: '18 Nov', next: '18 Dec' } : null,
      membership: signedIn ? { programmeId: 'yuva-chetana', name: 'Yuva Chetana', mark: 'युवा', status: 'Member' } : null,
      guna: guna && taken ? { name: gunaName[guna.dominant], takenOn: `${taken.day} ${taken.month}` } : null,
    };
  }, [status, mandala, reading, seasons, guna]);
}

// ───────────────────────────── Your plans ─────────────────────────────

export type Plan = { id: string; kind: 'event' | 'class'; title: string; /** "Sat 21 Nov, 4 PM at the ashram" */ when: string; href: string };

/** Upcoming registrations and classes. undefined while loading, [] when none. */
export function usePlans(): Plan[] | undefined {
  const events = useEvents();
  return useMemo(() => events?.filter(e => e.registered).map(e => {
    const t = istParts(e.startsAt);
    const where = e.place === 'Mahagathe Ashram' ? 'at the ashram' : e.place.toLowerCase();
    return { id: e.id, kind: e.pathwayId ? 'class' as const : 'event' as const, title: e.title,
      when: `${t.weekday} ${t.day} ${t.month.slice(0, 3)}, ${e.timeLabel.replace(' IST', '')} ${where}`, href: `/event/${e.id}` };
  }), [events]);
}

// ───────────────────────────── Reminders ─────────────────────────────

export type Reminder = { /** "HH:mm" 24-hour; null until a time is chosen. */ time: string | null; on: boolean };
export type Reminders = {
  daily: Reminder; word: Reminder; gatherings: { on: boolean };
  setDaily: (patch: Partial<Reminder>) => void;
  setWord: (patch: Partial<Reminder>) => void;
  setGatherings: (on: boolean) => void;
};
type ReminderState = Pick<Reminders, 'daily' | 'word' | 'gatherings'>;
const initialReminders = (): ReminderState => ({ daily: { time: null, on: false }, word: { time: '07:00', on: false }, gatherings: { on: true } });
let reminders = initialReminders();
const reminderListeners = new Set<() => void>();
const subscribeReminders = (l: () => void) => { reminderListeners.add(l); return () => { reminderListeners.delete(l); }; };
const getReminders = () => reminders;
function patchReminders(next: Partial<ReminderState>) { reminders = { ...reminders, ...next }; reminderListeners.forEach(l => l()); }
const setDaily = (patch: Partial<Reminder>) => patchReminders({ daily: { ...reminders.daily, ...patch } });
const setWord = (patch: Partial<Reminder>) => patchReminders({ word: { ...reminders.word, ...patch } });
const setGatherings = (on: boolean) => patchReminders({ gatherings: { on } });
/** Signing out or deleting the account forgets this phone's reminders. */
const resetReminders = () => patchReminders(initialReminders());

/** Works for guests too (reminders live on the phone). Notification permission is asked elsewhere. */
export function useReminders(): Reminders {
  const state = useSyncExternalStore(subscribeReminders, getReminders, getReminders);
  return useMemo(() => ({ ...state, setDaily, setWord, setGatherings }), [state]);
}

// ───────────────────────────── Saved ─────────────────────────────

/** Count of saved words and episodes for the Profile row. Mock: nothing saved. */
export function useSavedCount(): number | undefined { return 0; }

// ───────────────────────────── Account ─────────────────────────────

export type AccountActions = { signOut: () => Promise<void>; deleteAccount: () => Promise<void>; changePhone: () => Promise<void> };
/** Mock: signing out or deleting clears the demo account; the screen then returns to /welcome. */
export function useAccount(): AccountActions {
  const session = useSession();
  const { deleteAccount: remove } = useAccountActions();
  const signOutSession = session.signOut;
  const signOut = useCallback(async () => { await signOutSession(); resetReminders(); }, [signOutSession]);
  const deleteAccount = useCallback(async () => { await remove(); resetReminders(); }, [remove]);
  const changePhone = useCallback(async () => { /* The OTP flow in /sign-in confirms the new number. */ }, []);
  return useMemo(() => ({ signOut, deleteAccount, changePhone }), [signOut, deleteAccount, changePhone]);
}
