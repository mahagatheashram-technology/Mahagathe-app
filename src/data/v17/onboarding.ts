/**
 * v17 data contract, area A: first open, signing in, Home and the daily riddle.
 *
 * Mock mode (no keys) rules, so every state can be reached in Expo Go:
 *  - Sign-in code `000000` is always wrong (the OtpWrong state). Any other 6 digits are right.
 *  - A phone number ending in `0` finds an account that already has lamps (the Merge screen).
 *  - Onboarding answers are device-local; they are copied into the account profile after sign-in.
 *
 * Query hooks return `undefined` while loading and `null` for none.
 */
import { useCallback, useEffect, useMemo, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

import { isLiveBackend } from '../backend';
import { useClock } from '../clock';
import { useAnswerYaksha, useMandala, useProfile, useSession, useTodayPractice, useTodayYaksha, useUpdateProfile } from '../hooks';
import type { AgeBand, AuthProvider, YakshaQuestion } from '../types';
import { normaliseEmail } from '../email';
import { usePracticeAccess, type PracticeAccessState } from './practice';

// ───────────────────────────── Onboarding (device-local) ─────────────────────────────

export type OnboardingAgeBand = 'u13' | '13-17' | '18-24' | '25-39' | '40-59' | '60+';
export const ONBOARDING_AGE_BANDS: { value: OnboardingAgeBand; label: string }[] = [
  { value: 'u13', label: 'Under 13' }, { value: '13-17', label: '13–17' }, { value: '18-24', label: '18–24' },
  { value: '25-39', label: '25–39' }, { value: '40-59', label: '40–59' }, { value: '60+', label: '60 or over' },
];
export const isUnder18 = (band?: OnboardingAgeBand) => band === 'u13' || band === '13-17';
/** The account profile (v14 contract) uses its own bands; this maps v17 bands onto them. */
export const profileAgeBand = (band: OnboardingAgeBand): AgeBand =>
  ({ u13: 'under13', '13-17': '13-17', '18-24': '18-24', '25-39': '25-44', '40-59': '45-64', '60+': '65plus' } as const)[band];
export type ConsentState = 'none' | 'pending' | 'approved';
export type OnboardingValue = {
  seen: boolean; name?: string; ageBand?: OnboardingAgeBand; consent: ConsentState;
  setSeen: (seen: boolean) => void; setName: (name: string | undefined) => void;
  setAgeBand: (band: OnboardingAgeBand | undefined) => void; setConsent: (consent: ConsentState) => void;
};
type Saved = { seen: boolean; name?: string; ageBand?: OnboardingAgeBand; consent: ConsentState };
const KEY = 'mg-v17-onboarding';
const BANDS = ONBOARDING_AGE_BANDS.map(b => b.value);
let saved: Saved = { seen: false, consent: 'none' };
let ready = false;
let hydration: Promise<void> | undefined;
const listeners = new Set<() => void>();
const setters = {
  setSeen: (seen: boolean) => update({ seen }),
  setName: (name: string | undefined) => update({ name: name?.trim().slice(0, 40) || undefined }),
  setAgeBand: (ageBand: OnboardingAgeBand | undefined) => update({ ageBand }),
  setConsent: (consent: ConsentState) => update({ consent }),
};
let snapshot: OnboardingValue | undefined;
function rebuild() { snapshot = ready ? { ...saved, ...setters } : undefined; listeners.forEach(l => l()); }
function parse(value: string | null): Saved {
  try {
    const raw = JSON.parse(value ?? '{}') as Partial<Saved>;
    return { seen: raw.seen === true, name: typeof raw.name === 'string' ? raw.name.slice(0, 40) : undefined,
      ageBand: BANDS.includes(raw.ageBand as OnboardingAgeBand) ? raw.ageBand : undefined,
      consent: raw.consent === 'pending' || raw.consent === 'approved' ? raw.consent : 'none' };
  } catch { return { seen: false, consent: 'none' }; }
}
function hydrate() {
  return hydration ??= (async () => {
    try {
      const value = Platform.OS === 'web' ? typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY) : await SecureStore.getItemAsync(KEY);
      saved = { ...parse(value), ...(ready ? saved : {}) };
    } catch { /* Storage can be unavailable; this session still works. */ }
    ready = true; rebuild();
  })();
}
async function persist() {
  const value = JSON.stringify(saved);
  try { if (Platform.OS === 'web') localStorage.setItem(KEY, value); else await SecureStore.setItemAsync(KEY, value); } catch { /* Keep session state. */ }
}
function update(patch: Partial<Saved>) { saved = { ...saved, ...patch }; ready = true; rebuild(); void persist(); }
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
/** `undefined` until the device store has been read. */
export function useOnboarding(): OnboardingValue | undefined {
  void hydrate();
  return useSyncExternalStore(subscribe, () => snapshot, () => snapshot);
}
/** Dev and tests: forget everything this device knows about onboarding. */
export function resetOnboarding() { saved = { seen: false, consent: 'none' }; ready = true; rebuild(); void persist(); }

const delay = (ms = 350) => new Promise(resolve => setTimeout(resolve, ms));
const tenDigits = (phone: string) => { const d = phone.replace(/\D/g, '').slice(-10); if (!/^\d{10}$/.test(d)) throw new Error('Enter a 10-digit mobile number.'); return d; };

/** Mock: records `pending`. Real: creates a Guardian record and sends one SMS with the approval link. */
export async function requestGuardianConsent(phone: string): Promise<void> {
  tenDigits(phone); await delay();
  setters.setConsent('pending');
}

// ───────────────────────────── Signing in ─────────────────────────────

/** Set by a sign-in; cleared once the onboarding answers have been copied into the new account. */
let carryPending = false;
/**
 * Mounted once at the root. Right after sign-in the account is still being created (profiles.upsertFromIdentity),
 * so writing to it then fails. This waits until the profile exists, then copies the onboarding name and age over, once.
 */
export function useOnboardingCarryOver() {
  const profile = useProfile(); const updateProfile = useUpdateProfile(); const onboarding = useOnboarding();
  useEffect(() => {
    if (!carryPending || !profile || !onboarding) return;
    carryPending = false;
    const patch = { ...(onboarding.name ? { displayName: onboarding.name } : {}), ...(onboarding.ageBand ? { ageBand: profileAgeBand(onboarding.ageBand) } : {}) };
    if (Object.keys(patch).length) void updateProfile(patch).catch(() => { /* Best effort; Profile can correct it. */ });
  }, [profile, onboarding, updateProfile]);
}

export const MOCK_WRONG_CODE = '000000';
export type VerifyResult = 'ok' | 'wrong' | 'merge';
export type MergeChoice = 'account' | 'guest';
export type SignInFlow = {
  /** Phone OTP, kept for later (SMS needs a paid Clerk plan). */
  sendCode: (phone: string) => Promise<void>;
  sendEmailCode: (email: string) => Promise<void>;
  /** `identifier` is the phone or email the code went to. */
  verifyCode: (code: string, identifier: string) => Promise<VerifyResult>;
  withProvider: (provider: AuthProvider) => Promise<VerifyResult | 'cancelled'>;
};
export function useSignInFlow(): SignInFlow {
  const { sendOtp, sendEmailCode: sendEmail, verifyOtp, signInWithProvider } = useSession();
  /** After any successful sign-in: the onboarding name and age are carried over once the account exists (see useOnboardingCarryOver). */
  const afterSignIn = useCallback(async (identifier: string): Promise<VerifyResult> => {
    carryPending = true;
    setters.setSeen(true);
    // Mock: a phone ending in 0, or an email whose name ends in 0, already has lamps.
    return !isLiveBackend && /0(@|$)/.test(identifier.replace(/\s/g, '')) ? 'merge' : 'ok';
  }, []);
  const sendCode = useCallback(async (phone: string) => { await sendOtp(`+91${tenDigits(phone)}`); }, [sendOtp]);
  const sendEmailCode = useCallback(async (email: string) => { await sendEmail(normaliseEmail(email)); }, [sendEmail]);
  const verifyCode = useCallback(async (code: string, identifier: string): Promise<VerifyResult> => {
    if (!isLiveBackend && code === MOCK_WRONG_CODE) { await delay(); return 'wrong'; }
    if (!(await verifyOtp(code))) return 'wrong';
    return afterSignIn(identifier);
  }, [verifyOtp, afterSignIn]);
  const withProvider = useCallback(async (provider: AuthProvider) => {
    if ((await signInWithProvider(provider)) === 'cancelled') return 'cancelled' as const;
    return afterSignIn(provider);
  }, [signInWithProvider, afterSignIn]);
  return useMemo(() => ({ sendCode, sendEmailCode, verifyCode, withProvider }), [sendCode, sendEmailCode, verifyCode, withProvider]);
}
/** Both sides of the Merge screen. Mock values; the backend returns the real counts. */
export type MergeOffer = { name?: string; account: { lamps: number; lastPractised: string }; guest: { lamps: number } };
export function useMergeOffer(): MergeOffer {
  const profile = useProfile(); const onboarding = useOnboarding();
  const name = profile?.displayName?.trim() || onboarding?.name;
  return useMemo(() => ({ name, account: { lamps: 10, lastPractised: '17 November' }, guest: { lamps: 3 } }), [name]);
}
/** Keeps the chosen Mandala. Guna and saved words from the phone are added either way. */
export async function mergeGuest(choice: MergeChoice): Promise<void> { void choice; await delay(); }

// ───────────────────────────── Daily riddle ─────────────────────────────

const REVIEW_TAG = /\s*\[[^\]]+\]\s*$/;
const stripTag = (text: string) => text.replace(REVIEW_TAG, '').trimEnd();
/** Four choices: the delivered A–D order when there is one, else a fixed per-question order (the answer is never always first). */
export function riddleChoices(question: Pick<YakshaQuestion, 'id' | 'answer' | 'distractors' | 'options'>): string[] {
  if (question.options?.length) return [...question.options];
  const list = [...question.distractors];
  list.splice(([...question.id].reduce((sum, ch) => sum + ch.charCodeAt(0), 0) + 1) % (list.length + 1), 0, question.answer);
  return list;
}
export type Riddle = {
  id: string; dayKey: string; question: string; answer: string; choices: string[];
  /** "Mahābhārata, Yakṣa Praśna, Āraṇyaka Parva 3.297.41" */
  source: string; meaning: string;
  /** Delivered Sanskrit excerpt and "Think about it" line, when the question has them. */
  sanskrit?: string; reflection?: string;
  /** Alpha: the delivery's review status (e.g. "Editorially approved; source check pending"). */
  reviewStatus?: string;
  /** False for the Bhagavad Gītā riddles; true or absent for the Yakṣa’s questions to Yudhiṣṭhira. */
  yaksha?: boolean;
  choice: string | null; revealed: boolean; correct: boolean | null;
};
/** Today's riddle with the guest's or account's answer. Playable without an account. */
export function useRiddle(): { riddle: Riddle | null | undefined; answer: (choice: string | null) => Promise<void> } {
  const today = useTodayYaksha(); const answer = useAnswerYaksha();
  const riddle = useMemo<Riddle | null | undefined>(() => today === undefined || today === null ? today : {
    id: today.question.id, dayKey: today.question.dayKey, question: today.question.question, answer: today.question.answer,
    choices: riddleChoices(today.question), source: `Mahābhārata, ${stripTag(today.question.reference)}`, meaning: stripTag(today.question.meaning),
    sanskrit: today.question.sanskrit, reflection: today.question.reflection, reviewStatus: today.question.reviewStatus,
    yaksha: !today.question.reference.startsWith('Bhagavad Gītā'),
    choice: today.state.choice, revealed: today.state.revealed, correct: today.state.correct,
  }, [today]);
  return { riddle, answer };
}
/** The share-sheet fallback and message. The link domain is still to come, so no link is invented. */
export function riddleShareText(riddle: Pick<Riddle, 'question' | 'answer' | 'source'>, answered: boolean) {
  return answered ? `${riddle.question} … ${riddle.answer}. (${riddle.source}) Free in the Mahagathe app.` : `${riddle.question} Can you answer this? Free in the Mahagathe app.`;
}

// ───────────────────────────── Home ─────────────────────────────

export type HomeLamps = { lit: number; todayDone: boolean; firstDay: boolean; practiceTitle: string; /** ACC-03: Explorers see the practice but sign in to begin it. */ guest?: boolean;
  /** R2-HOM-02: the Samatha access state, the same one Practice shows. */ access?: PracticeAccessState };
/** Lamps count only for people who can store personal data; a guest starts on the first-day Home. */
export function useHomeLamps(): HomeLamps {
  const { canUsePersonalFeatures } = useSession();
  const mandala = useMandala(); const practice = useTodayPractice();
  const access = usePracticeAccess().samatha;
  return useMemo(() => {
    // Lamps show only once Samatha access is approved (R2-MED-01).
    const counts = canUsePersonalFeatures && access === 'approved';
    const lit = counts ? mandala?.sittingsDone ?? 0 : 0;
    const todayDone = counts && !!mandala?.todayComplete;
    return { lit, todayDone, firstDay: lit === 0 && !todayDone, practiceTitle: practice?.title ?? mandala?.practiceTitle ?? '', guest: !canUsePersonalFeatures, access };
  }, [canUsePersonalFeatures, mandala, practice, access]);
}
/** "Wednesday, 18 November" from the app clock. */
export function useTodayLabel(): string {
  const now = useClock();
  return useMemo(() => {
    const d = new Date(now);
    return `${['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][d.getDay()]}, ${d.getDate()} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][d.getMonth()]}`;
  }, [now]);
}
/** The Home greeting: "Samatha Bandhu" (copy S11.01, approved; editorial guidelines §1). */
export function useGreeting(): string {
  return 'Samatha Bandhu';
}
/** HOM-01 / HOM-02: "Samatha" on the first line, "[Name] Bandhu" on the second. Never "Bandhu Bandhu". */
export function greetingLines(name: string | undefined): { first: string; second: string } {
  const clean = name?.trim().replace(/\s+bandhu$/i, '') ?? '';
  return { first: 'Samatha', second: clean ? `${clean} Bandhu` : 'Bandhu' };
}
/** HOM-03 / D08 (the analyst's proposed definition, adopted for Release 1 pending the team's own). */
export const SAMATHA_MEANING = 'Samatha is a state of inner balance and equanimity, remaining steady in awareness through the changing circumstances of life.';
