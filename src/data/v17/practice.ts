/**
 * v17 practice contract (PRD v0.6 §5): lamp count, the "Before you sit" checklist, recording a practice,
 * the daily-reminder offer and player audio state. Built on the existing Mandala hooks, so it follows
 * mock / Convex automatically. Device-only choices (skip checklist, reminder answer) live in a small
 * persisted store because they need no account.
 */
import { useCallback, useMemo, useState, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

import { isLiveBackend } from '../backend';
import {
  useCompleteMandalaDay, useCurrentTime, useMandala, useMeditationAccess, useNotificationPrefs, usePracticeAudio, useProfile,
  useSession, useSetNotificationPref, useStartMandala, useTodayPractice, useUpdateProfile,
} from '../hooks';
import type { MeditationStatus } from '../types';

export const TOTAL_LAMPS = 40;
/** Practices that show the pre-play screen. */
export const FIRST_PRACTICES = 3;

// ───────────────────────────── device store ─────────────────────────────
type Device = { ready: boolean; skipChecklist: boolean; reminderAsked: boolean; reminderTime: string | null };
let device: Device = { ready: false, skipChecklist: false, reminderAsked: false, reminderTime: null };
const listeners = new Set<() => void>();
const storageKey = 'mg-v17-practice';
let hydration: Promise<void> | undefined;
const emit = () => listeners.forEach(l => l());
const read = async () => Platform.OS === 'web' ? (typeof localStorage === 'undefined' ? null : localStorage.getItem(storageKey)) : SecureStore.getItemAsync(storageKey);
function hydrate() {
  return hydration ??= (async () => {
    try {
      const saved = JSON.parse(await read() ?? '{}') as Partial<Device>;
      device = { ...device, skipChecklist: !!saved.skipChecklist, reminderAsked: !!saved.reminderAsked, reminderTime: saved.reminderTime ?? device.reminderTime };
    } catch { /* Storage can be unavailable; this session still works. */ }
    device = { ...device, ready: true };
    emit();
  })();
}
async function patchDevice(patch: Partial<Omit<Device, 'ready'>>) {
  device = { ...device, ...patch }; emit();
  const { ready: _ready, ...saved } = device;
  try {
    const value = JSON.stringify(saved);
    if (Platform.OS === 'web') localStorage.setItem(storageKey, value); else await SecureStore.setItemAsync(storageKey, value);
  } catch { /* Keep the in-memory choice. */ }
}
function useDevice() {
  void hydrate();
  return useSyncExternalStore(l => { listeners.add(l); return () => { listeners.delete(l); }; }, () => device, () => device);
}

/**
 * Zero-key demo switches, web only, read once from the page URL: `?mgLit=0` starts with that many lamps,
 * `?mgOffline=1` makes the player's audio fail, `?mgReminder=06:00` sets a reminder time. Never active with a live backend.
 */
const demo = (() => {
  const base = { lit: null as number | null, offline: false, reminder: null as string | null, sitting: null as number | null };
  if (isLiveBackend || Platform.OS !== 'web' || typeof window === 'undefined') return base;
  const q = new URLSearchParams(window.location.search);
  const lit = Number(q.get('mgLit'));
  const sitting = Number(q.get('mgSitting'));
  return { lit: q.has('mgLit') && Number.isFinite(lit) ? Math.max(0, Math.min(TOTAL_LAMPS, Math.floor(lit))) : null, offline: q.get('mgOffline') === '1', reminder: q.get('mgReminder'),
    sitting: q.has('mgSitting') && sitting > 0 ? Math.floor(sitting) : null };
})();
/** D02 / PRA-03: seconds of practice before a sitting lights a lamp (15 minutes; `?mgSitting=` shortens it on web demos only). */
export const QUALIFYING_SITTING_SEC = 15 * 60;
export const qualifyingSittingSec = () => demo.sitting ?? QUALIFYING_SITTING_SEC;
/** PRA-03 / PRA-04: only a sitting of at least the qualifying length lights a lamp. */
export const sittingQualifies = (practisedSec: number, requiredSec = qualifyingSittingSec()) => practisedSec >= requiredSec;
let demoLit = demo.lit;
if (demo.reminder) device = { ...device, reminderTime: demo.reminder };

// ───────────────────────────── Round 2: access ─────────────────────────────
/**
 * R2-MED / R2-HOM-02: one place that says what Home and Practice may offer. `guest` has no account;
 * the other states come from the server. `loading` while either is unknown, so no screen flashes the wrong state.
 */
/**
 * Round 2 final handover §3 (17 Dec 2026): Alpha shows the meditation information and registration only. While true, no
 * one reaches the player, the lamps, the Mandala, Dhyanbhaari or the practice reminder, whatever the server holds.
 * Set to false for the version that brings guided audio, attendance approval and the 40-day Mandala.
 */
export const MEDITATION_REGISTRATION_ONLY = true;
export type PracticeAccessState = 'loading' | 'guest' | MeditationStatus;
export type PracticeAccessSummary = { samatha: PracticeAccessState; dhyanbhaari: PracticeAccessState; dhyanbhaariEligible: boolean };
export function usePracticeAccess(): PracticeAccessSummary {
  const { status, canUsePersonalFeatures } = useSession();
  const access = useMeditationAccess();
  return useMemo(() => {
    if (status === 'loading') return { samatha: 'loading', dhyanbhaari: 'loading', dhyanbhaariEligible: false };
    if (!canUsePersonalFeatures) return { samatha: 'guest', dhyanbhaari: 'guest', dhyanbhaariEligible: false };
    if (!access) return { samatha: 'loading', dhyanbhaari: 'loading', dhyanbhaariEligible: false };
    if (MEDITATION_REGISTRATION_ONLY) return { samatha: access.samatha === 'none' ? 'none' : 'registered', dhyanbhaari: 'none', dhyanbhaariEligible: false };
    return access;
  }, [status, canUsePersonalFeatures, access]);
}

// ───────────────────────────── lamps ─────────────────────────────
export type PracticeCount = {
  lit: number; total: number;
  /** True for the first three practices, which show the pre-play screen. */
  firstPractices: boolean;
  /** Today's lamp is already lit. Practising again the same day does not light another. */
  todayDone: boolean;
  /** The lamp number today's practice lights (1…40). */
  next: number;
};
/** undefined while loading. */
export function usePracticeCount(): PracticeCount | undefined {
  const mandala = useMandala();
  const override = useSyncExternalStore(l => { listeners.add(l); return () => { listeners.delete(l); }; }, () => demoLit, () => demoLit);
  return useMemo(() => {
    if (override == null && mandala === undefined) return undefined;
    const lit = Math.min(TOTAL_LAMPS, override ?? mandala?.sittingsDone ?? 0);
    const todayDone = override == null && !!mandala?.todayComplete;
    return { lit, total: TOTAL_LAMPS, firstPractices: lit < FIRST_PRACTICES, todayDone, next: lit >= TOTAL_LAMPS ? 1 : todayDone ? Math.max(1, lit) : lit + 1 };
  }, [mandala, override]);
}

/** Lights today's lamp (starting a new Mandala first when there is none or it is complete). Safe to call twice on one day. */
export function useRecordPractice() {
  const mandala = useMandala();
  const start = useStartMandala();
  const complete = useCompleteMandalaDay();
  const today = useTodayPractice();
  return useCallback(async () => {
    if (demoLit != null) { demoLit = Math.min(TOTAL_LAMPS, demoLit + 1); emit(); return; }
    if ((!mandala || mandala.sittingsDone >= TOTAL_LAMPS) && today) await start(today.id);
    await complete();
  }, [mandala, today, start, complete]);
}

// ───────────────────────────── checklist ─────────────────────────────
/** `text` may be null if a line is withdrawn; screens then show a Slot. */
export type ChecklistItem = { id: string; text: string | null };
export type Checklist = { ready: boolean; items: ChecklistItem[]; skipNextTime: boolean; setSkipNextTime: (skip: boolean) => void };
/** Approved copy S25.07–09 (P-CHECK: three items). */
const checklistItems: ChecklistItem[] = ['I am seated comfortably.', 'My phone is on silent.', 'I am ready to practise.'].map((text, i) => ({ id: `item-${i + 1}`, text }));
export function useChecklist(): Checklist {
  const d = useDevice();
  const setSkipNextTime = useCallback((skip: boolean) => { void patchDevice({ skipChecklist: skip }); }, []);
  return useMemo(() => ({ ready: d.ready, items: checklistItems, skipNextTime: d.skipChecklist, setSkipNextTime }), [d.ready, d.skipChecklist, setSkipNextTime]);
}

// ───────────────────────────── reminder ─────────────────────────────
const pad = (n: number) => String(n).padStart(2, '0');
export type ReminderPermission = 'granted' | 'denied' | 'unavailable';
/** expo-notifications is not part of this milestone, so the choice is stored and no system prompt appears. */
async function requestReminderPermission(): Promise<ReminderPermission> { return 'unavailable'; }

export type ReminderOffer = {
  /** True until the person has answered once. */
  pending: boolean; answer: 'none' | 'yes' | 'no';
  /** Local time of this practice as HH:MM; the reminder repeats at this time. */
  time: string;
  /** Asks for notification permission only now, after "Yes". */
  accept: () => Promise<ReminderPermission>;
  decline: () => void;
};
export function useReminderOffer(): ReminderOffer {
  const d = useDevice();
  const now = useCurrentTime();
  const [time] = useState(() => { const date = new Date(now); return `${pad(date.getHours())}:${pad(date.getMinutes())}`; });
  const [answer, setAnswer] = useState<'none' | 'yes' | 'no'>('none');
  const setPref = useSetNotificationPref();
  const updateProfile = useUpdateProfile();
  const accept = useCallback(async () => {
    setAnswer('yes');
    await patchDevice({ reminderAsked: true, reminderTime: time });
    // Signed-in people also get it on their profile. Guests keep the device-only choice.
    try { await updateProfile({ reminderTime: time }); await setPref('practiceReminder', true); } catch { /* Needs an account. */ }
    return requestReminderPermission();
  }, [time, updateProfile, setPref]);
  const decline = useCallback(() => { setAnswer('no'); void patchDevice({ reminderAsked: true }); }, []);
  return { pending: d.ready && !d.reminderAsked, answer, time, accept, decline };
}

/** HH:MM of the daily practice reminder, or null when off. */
export function useDailyReminder(): { time: string | null } | undefined {
  const d = useDevice();
  const profile = useProfile();
  const prefs = useNotificationPrefs();
  if (!d.ready || prefs === undefined) return undefined;
  const account = profile?.reminderTime && prefs.practiceReminder ? profile.reminderTime : null;
  return { time: account ?? d.reminderTime };
}

// ───────────────────────────── player audio ─────────────────────────────
export type PlayerAudio = {
  /** 'ready' with no url means the silent timer stands in (approved audio not supplied, PRD D-21). */
  status: 'idle' | 'loading' | 'ready' | 'offline';
  url?: string;
  load: () => Promise<boolean>;
};
export function usePlayerAudio(practiceId: string | undefined): PlayerAudio {
  const requestAudio = usePracticeAudio();
  const [state, setState] = useState<{ status: PlayerAudio['status']; url?: string }>({ status: 'idle' });
  const load = useCallback(async () => {
    if (!practiceId) return false;
    setState({ status: 'loading' });
    if (demo.offline) { setState({ status: 'offline' }); return false; }
    if (!isLiveBackend) { setState({ status: 'ready' }); return true; }
    try {
      const url = await requestAudio(practiceId);
      if (!url) throw new Error('No audio yet.');
      setState({ status: 'ready', url }); return true;
    } catch { setState({ status: 'offline' }); return false; }
  }, [practiceId, requestAudio]);
  return { status: state.status, url: state.url, load };
}
