/**
 * THE DATA CONTRACT. Screens import ONLY from '@/data' (this file + types).
 *
 * Semantics mirror Convex `useQuery` / `useMutation`:
 *   - query hooks return `undefined` while loading, then the value (or `null` = none).
 *   - action hooks return async functions that resolve when the write is confirmed.
 *
 * Current implementation: MOCK MODE (in-memory, see mockStore.ts) so the app runs in Expo Go
 * with no keys. The backend thread swaps each hook body for Convex + Clerk when
 * EXPO_PUBLIC_CONVEX_URL / EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY are set — signatures must not change.
 *
 * Every selector passed to useMockState must return a STABLE reference (a stored field),
 * never a freshly built object/array — derive with useMemo afterwards.
 */
import { useCallback, useMemo } from 'react';
import { saveDeviceReading, useDeviceReading } from './readingDevice';
import { cleanRegistration, mandalaRule } from '../../convex/lib/logic';

import * as fx from './fixtures';
import { mockAccountKey, readMockV14, persistMockV14, eraseMockV14 } from './mockV14Persistence';
import { groupVakyams, gunaResultFromAnswers, riddleForDay } from './v14';
import { useGuestYakshaAnswers, saveGuestYakshaAnswer } from './yakshaDeviceStore';
import { clearMockUserData, getMockSessionGeneration, delay, getState, setState, useMockState } from './mockStore';
import type {
  AuthProvider,
  AgeBand,
  DonationResult,
  Episode,
  EventItem,
  GroupCount,
  Mandala,
  NotificationPrefs,
  Practice,
  Profile,
  ReadingProgress,
  Role,
  Season,
  Session,
  Vakyam,
  VakyamTheme,
  WisdomSearchResult,
  VolunteerSignup,
} from './types';
import { isMinor, THEME_LABELS } from './types';
import { semanticScore } from './search';
import { canUsePersonalFeatures } from './session';
import { phoneWithCountryCode } from './phone';
import { isActualEvent } from './sampleEvents';
import { maskEmail, normaliseEmail } from './email';
import { istDay, useClock } from './clock';
import { Linking } from 'react-native';
export { useLocalSeriesNotification as useSeriesNotification } from './seriesNotification';

/** R2-MHB-02: same limit as the server. */
export const REFLECTION_MAX = 5000;

async function personalDelay(ms = 350) {
  const generation = getMockSessionGeneration();
  requirePersonalAccess();
  await delay(ms);
  if (getMockSessionGeneration() !== generation) throw new Error('Session changed.');
  requirePersonalAccess();
}

/** Round 2 R2-MED: the mock mirror of the server gate. Dhyanbhaari also accepts the earlier v14 unlock. */
function mockPracticeAllowed(practiceId: string | undefined) {
  const s = getState();
  return practiceId === 'dhyanbhaari' ? s.meditation.dhyanbhaari === 'approved' || s.practiceUnlocks.dhyanbhaari : s.meditation.samatha === 'approved';
}
const ACCESS_MESSAGE = 'Practice access is approved by Mahagathe after the introductory session.';

function requirePersonalAccess() {
  const s = getState();
  if (!canUsePersonalFeatures(s.session, s.profile)) throw new Error('Finish setup and guardian consent first.');
}


// ───────────────────────────── Session / auth (Clerk later) ─────────────────────────────

export function useSession(): Session {
  const status = useMockState((s) => s.session);
  const profile = useMockState(s => s.profile);
  const sendOtp = useCallback(async (phone: string) => {
    await delay();
    setState(() => ({ pendingIdentifier: phoneWithCountryCode(phone) }));
  }, []);
  const sendEmailCode = useCallback(async (email: string) => {
    await delay();
    setState(() => ({ pendingIdentifier: normaliseEmail(email) }));
  }, []);
  const verifyOtp = useCallback(async (code: string) => {
    if (!/^\d{6}$/.test(code)) return false;
    return signInMock(getState().pendingIdentifier ?? '+910000000210');
  }, []);
  const signInWithProvider = useCallback(async (provider: AuthProvider) => {
    // Mock: the browser sheet always succeeds as a fixed account per provider.
    return (await signInMock(`${provider}.guest@example.com`)) ? 'complete' as const : 'cancelled' as const;
  }, []);
  const continueAsGuest = useCallback(() => setState(() => ({ session: 'guest' })), []);
  const signOut = useCallback(async () => {
    await delay(150);
    clearMockUserData();
  }, []);
  return { status, isSignedIn: status === 'signedIn', canUsePersonalFeatures: canUsePersonalFeatures(status, profile), sendOtp, sendEmailCode, verifyOtp, signInWithProvider, continueAsGuest, signOut };
}
/** One mock account per phone number or email; its lamps and answers persist on this device. */
async function signInMock(identifier: string): Promise<boolean> {
  const generation = getMockSessionGeneration();
  await delay();
  const savedV14 = await readMockV14(identifier);
  if (generation !== getMockSessionGeneration()) return false;
  const email = identifier.includes('@');
  setState((s) => ({
    ...savedV14, accountStorageKey: mockAccountKey(identifier),
    session: 'signedIn',
    profile: s.profile ?? {
      id: 'me',
      displayName: '',
      phoneMasked: email ? '' : `+91 ••••• ••${identifier.slice(-3)}`,
      ...(email ? { emailMasked: maskEmail(identifier) } : {}),
      hasPhone: !email,
      ageBand: null,
      roles: [],
      language: 'en',
      reminderTime: '06:00',
      guardianConsent: 'notRequired',
      enrolled: false,
    },
  }));
  return true;
}

// ───────────────────────────── Profile ─────────────────────────────

/** null = guest/signed out. A profile with empty displayName/ageBand needs setup (P-03). */
export function useProfile(): Profile | null | undefined {
  return useMockState((s) => s.profile);
}

export function useUpdateProfile() {
  return useCallback(
    async (
      patch: Partial<Pick<Profile, 'displayName' | 'ageBand' | 'roles' | 'language' | 'reminderTime'>>,
    ) => {
      await delay();
      setState((s) => {
        if (!s.profile) return {};
        const next = { ...s.profile, ...patch };
        if (s.profile.ageBand && isMinor(s.profile.ageBand) && patch.ageBand && patch.ageBand !== s.profile.ageBand) throw new Error('Contact support to correct your age band.');
        if (patch.ageBand) next.guardianConsent = isMinor(patch.ageBand) ? s.profile.guardianConsent : 'notRequired';
        if (!next.ageBand || (isMinor(next.ageBand) && next.guardianConsent !== 'granted')) {
          return { gunaResult: null, gunaPrompt: 'unseen', practiceUnlocks: { dhyanbhaari: false }, seriesAccess: [], yakshaAnswers: {}, profile: { ...next, displayName: '', roles: [], reminderTime: null, guardianConsent: 'pending' } };
        }
        return { profile: next };
      });
      if (!canUsePersonalFeatures(getState().session, getState().profile)) await eraseMockV14();
    },
    [],
  );
}

/**
 * P-04 / T-02: a user under 18 picked an age band. Ask a guardian to consent. Stores ONLY the
 * age band and marks consent `pending`: no name or other data is saved until the guardian agrees.
 * Mock: records the band and `pending`. Real: creates a Guardian record + sends the consent link.
 */
export function useSetPhone() {
  return useCallback(async (phone: string) => {
    await delay();
    const digits = phone.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(digits.slice(-10)) || digits.length < 10) throw new Error('Enter a valid mobile number.');
    setState((s) => (s.profile ? { profile: { ...s.profile, hasPhone: true, phone: `+91${digits}`, phoneMasked: `+91 ••••• ••${digits.slice(-3)}` } } : {}));
  }, []);
}
export function useRequestGuardianConsent() {
  return useCallback(async (input: { ageBand: AgeBand; guardianPhone: string }) => {
    await delay();
    phoneWithCountryCode(input.guardianPhone);
    if (!isMinor(input.ageBand)) throw new Error('Choose a minor age band.');
    const previous = getState().profile;
    await eraseMockV14();
    if (previous?.ageBand && isMinor(previous.ageBand) && previous.ageBand !== input.ageBand) throw new Error('Contact support to correct your age band.');
    clearMockUserData();
    setState(() => {
      if (!previous) return {};
      return {
        session: 'signedIn',
        profile: { ...previous, ageBand: input.ageBand, displayName: '', roles: [], reminderTime: null, guardianConsent: 'pending' },
      };
    });
  }, []);
}

export function useNotificationPrefs(): NotificationPrefs | undefined {
  return useMockState((s) => s.prefs);
}

export function useSetNotificationPref() {
  return useCallback(async (key: keyof NotificationPrefs, value: boolean) => {
    requirePersonalAccess();
    setState((s) => ({ prefs: { ...s.prefs, [key]: value } }));
  }, []);
}

/** P-08 stubs. */
export function useAccountActions() {
  return {
    requestDataExport: async () => {
      requirePersonalAccess();
      await delay();
    },
    deleteAccount: async () => {
      await delay();
      await eraseMockV14();
      clearMockUserData();
    },
  };
}

export const ROLE_LABELS: Record<Role, string> = {
  sadhaka: 'Sādhaka',
  student: 'Student',
  parent: 'Parent',
  volunteer: 'Volunteer',
  donor: 'Donor',
};

// ───────────────────────────── Wisdom: Guru Vākyam ─────────────────────────────

/** Like the backend: the newest Vākyam published on or before today. */
export function useTodayVakyam(): Vakyam | undefined {
  const day = istDay(useClock());
  return useMemo(() => [...fx.vakyams].filter(v => v.date <= day).sort((a, b) => b.date.localeCompare(a.date))[0] ?? fx.vakyams[0], [day]);
}

export function useVakyam(id: string | undefined): Vakyam | null | undefined {
  return useMemo(() => {
    const vakyam = fx.vakyams.find(v => v.id === id);
    return vakyam ? { ...vakyam, related: fx.vakyamRelatedPreviews[vakyam.id] ?? vakyam.related } : null;
  }, [id]);
}

/** Counts of words already out (dated today or earlier), like the backend. */
export function useVakyamThemes() {
  const day = istDay(useClock());
  return useMemo(() => fx.themeSummaries.map(t => ({ ...t, count: fx.vakyams.filter(v => v.theme === t.theme && v.date <= day).length })), [day]);
}

export function useVakyamsByTheme(theme: VakyamTheme): Vakyam[] | undefined {
  const day = istDay(useClock());
  return useMemo(() => fx.vakyams.filter((v) => v.theme === theme && v.date <= day), [theme, day]);
}

export function useSavedVakyam(id: string) {
  const saved = useMockState((s) => s.savedVakyamIds);
  const isSaved = saved.includes(id);
  const toggle = useCallback(
    () => {
      requirePersonalAccess();
      setState((s) => ({
        savedVakyamIds: s.savedVakyamIds.includes(id)
          ? s.savedVakyamIds.filter((x) => x !== id)
          : [...s.savedVakyamIds, id],
      }));
    },
    [id],
  );
  return { isSaved, toggle };
}

/** W-05 */
export function useReportContent() {
  return useCallback(async (_input: { contentId: string; reason: string }) => {
    await personalDelay();
  }, []);
}

/**
 * W-14: search published Vākyams and episodes. Accepts spelling/transliteration variants.
 * Mock implementation filters fixtures on the client; the backend may use Convex search.
 * Returns empty lists for an empty query.
 */
export function useWisdomSearch(query: string): WisdomSearchResult | undefined {
  return useMemo(() => {
    const q = query.trim();
    if (!q) return { vakyams: [], episodes: [] };
    return {
      vakyams: fx.vakyams.filter((v) => !v.text.startsWith('[') &&
        semanticScore(`${v.text} ${v.meaning} ${THEME_LABELS[v.theme]} vakyam mahamuni`, q) > 0,
      ).sort((a, b) => semanticScore(`${b.text} ${b.meaning}`, q) - semanticScore(`${a.text} ${a.meaning}`, q)),
      episodes: fx.episodes
        .map(e => ({ episode: e, score: semanticScore(`${e.title} ${e.seasonTitle} ${e.boriRange} ${e.paragraphs.join(' ')} ${(fx.wisdomSearchKeywords[e.id] ?? []).join(' ')} episode mahabharata`, q) }))
        .filter((entry, _i, all) => entry.score > 0 && (q.split(/\s+/).length < 4 || entry.score === Math.max(...all.map(x => x.score))))
        .sort((a, b) => b.score - a.score)
        .map(({ episode }) => episode)
        .map(({ id, seasonId, number, title, readMinutes, seasonTitle, boriRange }) => ({
          id,
          seasonId,
          number,
          title,
          readMinutes,
          seasonTitle,
          boriRange,
        })),
    };
  }, [query]);
}

export function useSmallStep() {
  return fx.smallSteps[0];
}

// ───────────────────────────── Sādhanā ─────────────────────────────

export function usePractices(): (Practice & { locked: boolean })[] | undefined {
  const enrolled = useMockState((s) => s.practiceUnlocks.dhyanbhaari);
  const meditation = useMockState((s) => s.meditation);
  return useMemo(
    () =>
      fx.practices.map((p) => {
        const locked = p.id === 'dhyanbhaari' ? !(enrolled || meditation.dhyanbhaari === 'approved') : meditation.samatha !== 'approved';
        return { ...p, locked, description: locked ? '' : p.description, preparation: locked ? [] : p.preparation, audioUrl: locked ? undefined : p.audioUrl };
      }),
    [enrolled, meditation],
  );
}

export function useTodayPractice(): Practice | undefined {
  return fx.practices[0];
}

export function usePractice(id: string | undefined): (Practice & { locked: boolean }) | null | undefined {
  const list = usePractices();
  return useMemo(() => list?.find((p) => p.id === id) ?? null, [list, id]);
}

/** Preserve the old grid as audit history; count sittings across all calendar dates. */
function mockCompletionDays(mandala: Mandala, audit: readonly string[]) {
  const historical = mandala.days.flatMap((state, index) => state === 'sat'
    ? [new Date(Date.parse(mandala.startDate) + index * 86400000).toISOString().slice(0, 10)] : []);
  return [...new Set([...historical, ...audit])].sort();
}

export function useMandala(): Mandala | null | undefined {
  const mandala = useMockState(s => s.mandala);
  const audit = useMockState(s => s.mandalaCompletionDays);
  const day = istDay(useClock());
  return useMemo(() => {
    if (!mandala) return null;
    const dates = mockCompletionDays(mandala, audit);
    const rule = mandalaRule(mandala.startDate, day, dates);
    const elapsed = Math.floor((Date.parse(day) - Date.parse(mandala.startDate)) / 86400000) + 1;
    const days = mandala.days.map((state, i) => state === 'sat' ? state : i + 1 < elapsed ? 'missed' : i + 1 === elapsed ? 'today' : 'future') as Mandala['days'];
    return { ...mandala, currentDay: Math.min(40, Math.max(1, elapsed)), days, daysSat: rule.sittingsDone,
      sittingsDone: rule.sittingsDone, lastSittingAt: dates.filter(date => date <= day).at(-1) ?? null,
      todayComplete: rule.todayComplete };
  }, [mandala, audit, day]);
}

export function useGroupCount(): GroupCount | undefined {
  const todayCount = useMockState((s) => s.groupTodayCount);
  const cycleSittings = useMockState((s) => s.groupCycleSittings);
  return useMemo(() => ({ todayCount, cycleSittings }), [todayCount, cycleSittings]);
}

/** S-09 / T-05: idempotent — completing twice records once. */
export function useCompleteMandalaDay() {
  return useCallback(async () => {
    await personalDelay();
    if (!mockPracticeAllowed(getState().mandala?.practiceId)) throw new Error(ACCESS_MESSAGE);
    setState((s) => {
      const base = s.mandala;
      if (!base) throw new Error('No active Mandala was found.');
      const day = istDay(Date.now());
      const dates = mockCompletionDays(base, s.mandalaCompletionDays);
      const rule = mandalaRule(base.startDate, day, dates, s.lastCountedSittingDay === day);
      if (rule.decision === 'existing') return {};
      if (rule.decision === 'dailyLimit') throw new Error('Only one sitting can count per IST day.');
      if (rule.decision !== 'insert') throw new Error('This Mandala has no sittings remaining.');
      const elapsed = Math.floor((Date.parse(day) - Date.parse(base.startDate)) / 86400000);
      const days = base.days.slice();
      if (elapsed < 40) days[elapsed] = 'sat';
      return {
        mandala: { ...base, days, daysSat: rule.sittingsDone + 1, sittingsDone: rule.sittingsDone + 1, lastSittingAt: day, todayComplete: true },
        mandalaCompletionDays: [...s.mandalaCompletionDays, day],
        lastCountedSittingDay: day,
        groupTodayCount: s.groupTodayCount + 1,
        groupCycleSittings: s.groupCycleSittings + 1,
      };
    });
  }, []);
}

/** S-08 */
export function useStartMandala() {
  return useCallback(async (practiceId: string) => {
    await personalDelay();
    const p = fx.practices.find((x) => x.id === practiceId) ?? fx.practices[0];
    if (!mockPracticeAllowed(p.id)) throw new Error(ACCESS_MESSAGE);
    const days = Array.from({ length: 40 }, (_, i) => (i === 0 ? 'today' : 'future')) as Mandala['days'];
    const previous = getState();
    if (previous.mandala && !mandalaRule(previous.mandala.startDate, istDay(Date.now()), mockCompletionDays(previous.mandala, previous.mandalaCompletionDays)).complete) {
      if (previous.mandala.practiceId !== p.id) throw new Error('Finish your active Mandala before starting another.');
      return;
    }
    setState(() => ({
      mandalaCompletionDays: [],
      mandala: {
        id: `mandala-${Date.now()}`,
        practiceId: p.id,
        practiceTitle: p.title,
        startDate: istDay(Date.now()),
        currentDay: 1,
        days,
        sittingsDone: 0,
        lastSittingAt: null,
        daysSat: 0,
        streak: 0,
        todayComplete: false,
      },
    }));
  }, []);
}

// ───────────────────────────── Itihāsa (Mahabharata) ─────────────────────────────

export function useSeasons(): Season[] | undefined {
  return fx.seasons;
}

export function useSeasonEpisodes(seasonId: string) {
  return useMemo(() => fx.episodes.filter((e) => e.seasonId === seasonId), [seasonId]);
}

export function useEpisode(id: string | undefined): Episode | null | undefined {
  return useMemo(() => fx.episodes.find((e) => e.id === id) ?? null, [id]);
}

/** H-07 / MHB-06: the resume card for Home and Wisdom. A finished episode resumes at the next one (D07). */
export function useContinueReading(): ReadingProgress | null | undefined {
  const device = useDeviceReading();
  return useMemo(() => device.ready ? readingProgressFor(device.lastEpisodeId, device.positions) : undefined, [device]);
}
/** Shared by the mock and the live Explorer path: last episode + its progress → the card, or null. */
export function readingProgressFor(lastId: string | null, positions: Record<string, number>): ReadingProgress | null {
  if (!lastId) return null;
  let e = fx.episodes.find((x) => x.id === lastId);
  let progress = positions[lastId] ?? 0;
  if (e && progress >= 1) { e = fx.episodes.find((x) => x.id === e!.nextEpisodeId); progress = e ? positions[e.id] ?? 0 : 0; }
  const season = fx.seasons.find((x) => x.id === e?.seasonId);
  if (!e || !season) return null;
  return {
    episode: { id: e.id, seasonId: e.seasonId, number: e.number, title: e.title, readMinutes: e.readMinutes, seasonTitle: season.title, seasonDevanagari: season.devanagari, seasonRoman: season.roman },
    progress: progress >= 1 ? 0 : progress,
    minutesLeft: Math.max(1, Math.round(e.readMinutes * (1 - (progress >= 1 ? 0 : progress)))),
  };
}

/**
 * W-08: furthest saved read position for one episode, 0..1 (0 = never opened).
 * `undefined` until the phone's copy has been read — callers must wait for a number before restoring.
 */
export function useReadingPosition(episodeId: string | undefined): number | undefined {
  const device = useDeviceReading();
  return device.ready ? (episodeId ? device.positions[episodeId] ?? 0 : 0) : undefined;
}

/** W-08 / MHB-04: Explorers keep progress too (MHB-11), on the phone. */
export function useSaveReadingPosition() {
  return useCallback(async (episodeId: string, progress: number) => {
    await saveDeviceReading(episodeId, progress);
  }, []);
}

// ───────────────────────────── Sangha: events, vibhagas, paramparā ─────────────────────────────

export function useEvents(limit?: number): EventItem[] | undefined {
  const now = useClock();
  const registered = useMockState((s) => s.registeredEventIds);
  return useMemo(() => {
    const list = fx.events
      .filter(e => isActualEvent(e) && Date.parse(e.startsAt) > now)
      .map((e) => ({ ...e, registered: registered.includes(e.id) }))
      .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
    return limit ? list.slice(0, limit) : list;
  }, [registered, limit, now]);
}

/** T-12. Requires sign-in: callers route guests to Welcome first. */
export function useRegisterForEvent() {
  return useCallback(async (eventId: string, register = true) => {
    requirePersonalAccess();
    if (register && !fx.events.some(e => e.id === eventId && Date.parse(e.startsAt) > Date.now())) throw new Error('This event has ended.');
    await personalDelay();
    setState((s) => ({
      registeredEventIds: register
        ? Array.from(new Set([...s.registeredEventIds, eventId]))
        : s.registeredEventIds.filter((x) => x !== eventId),
    }));
  }, []);
}

export function useVibhagas() {
  return fx.vibhagas;
}

export function usePathways() {
  return fx.pathways;
}

/** null = unknown id. */
export function useVibhaga(id: string | undefined) {
  return useMemo(() => fx.vibhagas.find((v) => v.id === id) ?? null, [id]);
}

/** null = unknown id. */
export function usePathway(id: string | undefined) {
  return useMemo(() => fx.pathways.find((p) => p.id === id) ?? null, [id]);
}

/** G-06: resolves when the sign-up is stored. Callers must have collected explicit consent. */
export function useVolunteerSignup() {
  return useCallback(async (input: VolunteerSignup) => {
    requirePersonalAccess();
    if (!input.consent) throw new Error('Consent is required');
    await personalDelay(600);
  }, []);
}

/** Official contact for the About sheet. */
export function useContactInfo() {
  return fx.contact;
}

export function useParampara() {
  return fx.parampara;
}

// ───────────────────────────── Dāna (UPI) ─────────────────────────────

export function useDonationOptions() {
  return { purposes: fx.donationPurposes, presets: fx.donationPresets, currency: 'INR' as const };
}

/** G-07: mock resolves success after a short delay. Real: UPI intent via payment provider. */
/** Mock mode has no payment provider: Give keeps its demo UPI flow. */
export function usePayDonation(): null { return null; }
export function useDonationStatus(_id: string | undefined): undefined { return undefined; }
export function useCreateDonation() {
  return useCallback(async (input: { amount: number; purposeId: string }): Promise<DonationResult> => {
    await personalDelay(900);
    const purpose = fx.donationPurposes.find((p) => p.id === input.purposeId);
    const result: DonationResult = {
      id: `don-${Date.now()}`,
      status: 'success',
      amount: input.amount,
      purposeName: purpose?.name ?? '',
      receiptRef: `MGF-${Math.floor(Math.random() * 1e6)}`,
    };
    setState((s) => ({ donations: [result, ...s.donations] }));
    return result;
  }, []);
}

export const externalLinks: import('./types').ExternalLinks = { ...fx.links, ...fx.libraryLinks };

export function usePracticeAudio() {
  return useCallback(async (id: string) => { requirePersonalAccess(); const p = fx.practices.find(p => p.id === id); if (!mockPracticeAllowed(p?.id)) throw new Error(ACCESS_MESSAGE); return p?.audioUrl ?? null; }, []);
}
export function useExternalLinks(): import('./types').ExternalLinks { return externalLinks; }
export function useOpenWhatsApp() { return useCallback(async () => { await Linking.openURL(fx.links.whatsapp); }, []); }

export function useCurrentTime() { return useClock(); }

export function useDonationResult(id: string | undefined) { return useMockState(s => s.donations.find(d => d.id === id) ?? null); }

// ───────────────────────────── v14 foundation ─────────────────────────────
export function useTodayYaksha(): import('./types').TodayYaksha | null | undefined {
  const dayKey = istDay(useClock());
  const session = useMockState(s => s.session);
  const answers = useMockState(s => s.yakshaAnswers);
  const guestAnswers = useGuestYakshaAnswers();
  return useMemo(() => {
    const item = riddleForDay(fx.yakshaQuestions.filter(q => q.approved), fx.CONTENT_DAY_ONE, dayKey);
    if (!item) return null;
    const state = (session === 'signedIn' ? answers : guestAnswers)[dayKey];
    return { question: { ...item, dayKey }, state: state?.questionId === item.id ? state : { questionId: item.id, choice: null, revealed: false, correct: null } };
  }, [dayKey, session, answers, guestAnswers]);
}
export function useAnswerYaksha() {
  return useCallback(async (choice: string | null) => {
    const day = istDay(Date.now());
    const q = riddleForDay(fx.yakshaQuestions.filter(q => q.approved), fx.CONTENT_DAY_ONE, day);
    if (!q) throw new Error('No question today.');
    if (choice !== null && ![q.answer, ...q.distractors].includes(choice)) throw new Error('Choose one of today’s answers.');
    const value = { questionId: q.id, choice, revealed: true, correct: choice === null ? null : choice === q.answer };
    const s = getState();
    if (s.session === 'signedIn') { requirePersonalAccess(); setState(s => ({ yakshaAnswers: { ...s.yakshaAnswers, [day]: s.yakshaAnswers[day] ?? value } })); await persistMockV14(); }
    else { await saveGuestYakshaAnswer(day, value); }
  }, []);
}
export function useGunaResult(): import('./types').GunaResult | null | undefined {
  const result = useMockState(s => s.gunaResult); const session = useSession();
  return session.canUsePersonalFeatures ? result : null;
}
export function useSaveGunaResult() {
  return useCallback(async (input: import('./types').GunaResult) => {
    requirePersonalAccess();
    const result = gunaResultFromAnswers(input.answers, Date.now());
    setState(() => ({ gunaResult: result, gunaPrompt: 'done' }));
    await persistMockV14();
  }, []);
}
export function useGunaPrompt(): import('./types').GunaPrompt | undefined {
  const stored = useMockState(s => s.gunaPrompt);
  const { canUsePersonalFeatures: allowed } = useSession();
  const state = allowed ? stored : 'unseen';
  const setPrompt = useCallback(async (state: import('./types').GunaPromptState) => { requirePersonalAccess(); setState(() => ({ gunaPrompt: state })); await persistMockV14(); }, []);
  return useMemo(() => ({ state, setState: setPrompt, markLater: () => setPrompt('later'), markDone: () => setPrompt('done') }), [state, setPrompt]);
}
export function useSeries(): import('./types').Series[] | undefined { return fx.series; }
export function useSeriesById(id: string | undefined): import('./types').Series | null | undefined { return useMemo(() => fx.series.find(s => s.id === id) ?? null, [id]); }
export function useSeriesAccess(seriesId: string): boolean | undefined {
  const ids = useMockState(s => s.seriesAccess); const session = useSession();
  return session.canUsePersonalFeatures && ids.includes(seriesId);
}
export function usePracticeUnlocks(): import('./types').PracticeUnlocks | undefined { return useMockState(s => s.practiceUnlocks); }
/** Dev-only mock switch; live implementation always rejects. Never grants production access. */
export function useSetMockPracticeUnlock() {
  return useCallback(async (unlocked: boolean) => { requirePersonalAccess(); setState(() => ({ practiceUnlocks: { dhyanbhaari: unlocked } })); await persistMockV14(); }, []);
}
export function useVakyamCatalogue(theme?: VakyamTheme): import('./types').VakyamMonth[] | undefined {
  const day = istDay(useClock());
  return useMemo(() => groupVakyams(fx.vakyams.filter(v => v.date <= day && (!theme || v.theme === theme))), [theme, day]);
}

// ───────────────────────────── Round 2: meditation access and reflection notes ─────────────────────────────

/** R2-MED: the signed-in Bandhu's access states; guests are `none`. Eligibility follows the Samatha Mandala. */
export function useMeditationAccess(): import('./types').MeditationAccess | undefined {
  const session = useMockState(s => s.session);
  const meditation = useMockState(s => s.meditation);
  const mandala = useMockState(s => s.mandala);
  return useMemo(() => session !== 'signedIn' ? { samatha: 'none', dhyanbhaari: 'none', dhyanbhaariEligible: false }
    : { ...meditation, dhyanbhaariEligible: meditation.dhyanbhaariEligible || (mandala?.practiceId === 'intro-samatha' && mandala.sittingsDone >= 40) }, [session, meditation, mandala]);
}
/** R2-MED-01 / R2-REG-02: validates like the server; a second submission keeps the first registration. */
export function useRegisterForMeditation() {
  return useCallback(async (practice: import('./types').MeditationPractice, form: import('./types').MeditationRegistration) => {
    await personalDelay(500);
    cleanRegistration(form);
    const s = getState();
    if (practice === 'dhyanbhaari' && !(s.meditation.dhyanbhaariEligible || (s.mandala && s.mandala.sittingsDone >= 40))) throw new Error('Complete the Samatha Mandala before registering for Dhyanbhaari.');
    if (s.meditation[practice] !== 'none') return s.meditation[practice];
    setState(st => ({ meditation: { ...st.meditation, [practice]: 'registered' } }));
    await persistMockV14();
    return 'registered' as const;
  }, []);
}
/**
 * Zero-key demo only: moves a registration one step (registered → attendance → awaiting → approved), standing in
 * for the Mahagathe team's backend approval so the build can be reviewed end to end. The live build has no such action.
 */
export function useDemoAdvanceMeditation() {
  return useCallback(async (practice: import('./types').MeditationPractice) => {
    requirePersonalAccess();
    const order = ['registered', 'attendancePending', 'awaitingApproval', 'approved'] as const;
    setState(st => { const i = order.indexOf(st.meditation[practice] as typeof order[number]); return i < 0 || i === order.length - 1 ? {} : { meditation: { ...st.meditation, [practice]: order[i + 1] } }; });
    await persistMockV14();
  }, []);
}
/** R2-MHB-02: null for guests and when nothing is saved. */
export function useReflectionNote(episodeId: string | undefined): import('./types').ReflectionNote | null | undefined {
  const session = useMockState(s => s.session);
  const notes = useMockState(s => s.reflectionNotes);
  const text = episodeId && session === 'signedIn' ? notes[episodeId] : undefined;
  return useMemo(() => (text ? { text, updatedAt: 0 } : null), [text]);
}
export function useSaveReflectionNote() {
  return useCallback(async (episodeId: string, text: string) => {
    await personalDelay(300);
    const body = text.trim();
    if (body.length > REFLECTION_MAX) throw new Error(`Keep your reflection under ${REFLECTION_MAX} characters.`);
    setState(st => { const { [episodeId]: _old, ...rest } = st.reflectionNotes; return { reflectionNotes: body ? { ...rest, [episodeId]: body } : rest }; });
    await persistMockV14();
  }, []);
}
/** R2-REG-01: the mock account's name and the email or phone it signed in with. */
export function useContactPrefill(): import('./types').ContactPrefill | undefined {
  const session = useMockState(s => s.session);
  const profile = useMockState(s => s.profile);
  const identifier = useMockState(s => s.pendingIdentifier);
  return useMemo(() => {
    if (session !== 'signedIn') return { fullName: '', mobile: '', email: '' };
    const email = identifier?.includes('@') ? identifier : '';
    const mobile = identifier?.startsWith('+') ? identifier.replace(/\D/g, '').slice(-10) : '';
    return { fullName: profile?.displayName ?? '', mobile, email };
  }, [session, profile, identifier]);
}

/** Sangha forms are kept on the phone in the zero-key demo (v17/sangha.ts); nothing is sent. */
export function useSubmitSanghaForm() {
  return useCallback(async (_tag: 'sangha-programme' | 'sangha-community', _form: import('./types').SanghaFormInput, _programmeId?: string) => { await personalDelay(300); }, []);
}

// ───────────────────────────── Saved items and earlier forms ─────────────────────────────

/** Mock: Saved lives on the mock store. Newest first, `savedAt` as an ISO string. */
export function useSavedItems(): { kind: 'vakyam' | 'episode'; id: string; savedAt: string }[] {
  return useMockState(s => s.savedItems);
}
export function useSetSavedItem() {
  return useCallback((kind: 'vakyam' | 'episode', id: string, saved: boolean) => {
    setState(s => {
      const rest = s.savedItems.filter(item => !(item.kind === kind && item.id === id));
      return { savedItems: saved ? [{ kind, id, savedAt: new Date().toISOString() }, ...rest] : rest };
    });
  }, []);
}
/** Mock: earlier registrations are remembered on the Sangha store instead. */
export function useMySanghaForms(): { programmeIds: string[]; community: boolean } | null { return null; }
/** Mock: receipts live on the Sangha store. */
export function useMyDonations(): { id: string; status: 'pending' | 'success' | 'failed'; amount: number; purposeName: string; receiptRef?: string; createdAt: number }[] | null { return null; }
