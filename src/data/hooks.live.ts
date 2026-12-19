/** Live implementation of the screen data contract. Never imports mock fixtures. */
import { useUser } from '@clerk/clerk-expo';
import { useAction, useConvex, useMutation, useQuery } from 'convex/react';
import { useCallback, useMemo, useRef, useEffect, useState } from 'react';
import { Linking, Platform, Share } from 'react-native';

import type { Id } from '../../convex/_generated/dataModel';
import { useGuestYakshaAnswers, saveGuestYakshaAnswer } from './yakshaDeviceStore';
import { api } from '../../convex/_generated/api';
import { useLiveSession } from '../providers/LiveSessionProvider';
import { findAppleAccount, pauseAppleCredentialWatch } from './appleSignIn';
import { appleAuthorizationCode } from './appleNative';
import { useClock } from './clock';
import { phoneWithCountryCode } from './phone';
import { libraryLinks } from './libraryLinks';
import { isActualEvent } from './sampleEvents';
import { clearDeviceReading, deviceReadingOrder, saveDeviceReading, useDeviceReading } from './readingDevice';
import { readingProgressFor as mockReadingProgressFor } from './hooks.mock';
import type { Profile, Vakyam, VakyamTheme, VolunteerSignup } from './types';
export { useLocalSeriesNotification as useSeriesNotification } from './seriesNotification';

export const useSession = useLiveSession;
export function useProfile() { return useLiveSession().profile; }
export function useUpdateProfile() {
  const update = useMutation(api.profiles.updateProfile);
  return useCallback(async (patch: Partial<Pick<Profile, 'displayName' | 'ageBand' | 'roles' | 'language' | 'reminderTime'>>) => { await update({ patch }); }, [update]);
}
/** Saves the adult's mobile (10-digit Indian numbers get +91). */
export function useSetPhone() {
  const save = useMutation(api.profiles.setPhone);
  return useCallback(async (phone: string) => { await save({ phone }); }, [save]);
}
export function useRequestGuardianConsent() {
  const request = useMutation(api.profiles.requestGuardianConsent);
  return useCallback(async (input: Parameters<typeof request>[0]) => { await request({ ...input, guardianPhone: phoneWithCountryCode(input.guardianPhone) }); }, [request]);
}
export function useNotificationPrefs() {
  const { canUsePersonalFeatures: allowed } = useSession();
  const prefs = useQuery(api.profiles.notificationPrefs, allowed ? {} : 'skip');
  return allowed ? prefs : undefined;
}
export function useSetNotificationPref() {
  const update = useMutation(api.profiles.setNotificationPref);
  return useCallback(async (key: 'practiceReminder' | 'dailyVakyam' | 'registeredEvents', value: boolean) => { await update({ key, value }); }, [update]);
}
export function useAccountActions() {
  const client = useConvex();
  const remove = useMutation(api.profiles.deleteAccount);
  const revokeApple = useAction(api.appleAuth.revokeSignInWithApple);
  const { user } = useUser();
  const { signOut } = useSession();
  return {
    requestDataExport: async () => {
      const result = await client.query(api.profiles.requestDataExport, {});
      if (Platform.OS === 'web') {
        const url = URL.createObjectURL(new Blob([result.json], { type: 'application/json' }));
        const anchor = document.createElement('a');
        anchor.href = url; anchor.download = result.filename; anchor.click();
        URL.revokeObjectURL(url);
      } else await Share.share({ title: result.filename, message: result.json });
    },
    deleteAccount: async () => {
      // Apple accounts: revoke Sign in with Apple first (Apple requires it). Closing Apple's sheet throws
      // AppleConfirmationCancelledError and nothing is deleted; any other Apple problem never blocks deletion.
      const apple = Platform.OS === 'ios' ? findAppleAccount(user?.externalAccounts) : undefined;
      const resume = apple ? pauseAppleCredentialWatch() : null;
      try {
        if (apple) {
          const code = await appleAuthorizationCode(apple.providerUserId);
          if (code.status === 'ok') {
            const result = await revokeApple({ authorizationCode: code.authorizationCode }).catch(() => null);
            if (result?.status !== 'revoked') console.warn('Sign in with Apple revocation incomplete', result?.reason ?? 'request_failed');
          } else console.warn('Sign in with Apple revocation skipped', code.reason);
        }
      } finally { resume?.(); }
      await remove({});
      try {
        await user?.delete();
      } finally {
        await signOut().catch(() => {});
      }
    },
  };
}
export function useTodayVakyam() { return useQuery(api.wisdom.today, {}); }
export function useVakyam(id: string | undefined): Vakyam | null | undefined { const result = useQuery(api.wisdom.byId, id ? { id } : 'skip'); return id ? result : null; }
export function useVakyamThemes() { return useQuery(api.wisdom.themes, {}); }
export function useVakyamsByTheme(theme: VakyamTheme) { return useQuery(api.wisdom.byTheme, { theme }); }
export function useSavedVakyam(id: string) {
  const { canUsePersonalFeatures: allowed } = useSession();
  const saved = useQuery(api.wisdom.isSaved, allowed && id ? { id } : 'skip');
  const toggleSaved = useMutation(api.wisdom.toggleSaved);
  const toggle = useCallback(async () => { if (!allowed) throw new Error('Finish account setup first.'); await toggleSaved({ id }); }, [allowed, toggleSaved, id]);
  return { isSaved: saved ?? false, toggle };
}
export function useReportContent() {
  const report = useMutation(api.wisdom.report);
  return useCallback(async (input: { contentId: string; reason: string }) => { await report(input); }, [report]);
}
export function useWisdomSearch(query: string): import('./types').WisdomSearchResult | undefined {
  const client = useConvex();
  const exact = useQuery(api.wisdom.search, { text: query });
  const [semantic, setSemantic] = useState<{ query: string; result: import('./types').WisdomSearchResult } | null>(null);
  useEffect(() => {
    let active = true;
    if (!query.trim()) return;
    const timer = setTimeout(() => { void client.action(api.embeddings.search, { text: query }).then(result => { if (active) setSemantic({ query, result }); }).catch(() => { /* Reactive text result stays available. */ }); }, 250);
    return () => { active = false; clearTimeout(timer); };
  }, [client, query, exact]);
  return semantic?.query === query ? semantic.result : exact;
}
export function useSmallStep() { return useQuery(api.wisdom.smallStep, {}); }
export function usePractices() { return useQuery(api.sadhana.practices, {}); }
export function useTodayPractice() { return useQuery(api.sadhana.todayPractice, {}); }
export function usePractice(id: string | undefined) { const result = useQuery(api.sadhana.practice, id ? { id } : 'skip'); return id ? result : null; }
/** Fetch on an explicit play action: storage URLs never enter catalogue subscriptions. */
export function usePracticeAudio() {
  const request = useMutation(api.sadhana.getPracticeAudioUrl);
  return useCallback((id: string) => request({ id }), [request]);
}
export function useMandala() {
  const { canUsePersonalFeatures: allowed } = useSession();
  const value = useQuery(api.mandala.active, allowed ? {} : 'skip');
  return useMemo(() => !allowed ? null : value == null ? value : ({ ...value, sittingsDone: value.sittingsDone, lastSittingAt: value.lastSittingAt }), [allowed, value]);
}
export function useGroupCount() { return useQuery(api.mandala.groupCount, {}); }
export function useCompleteMandalaDay() {
  const complete = useMutation(api.mandala.completeToday);
  return useCallback(async () => { await complete({}); }, [complete]);
}
export function useStartMandala() {
  const start = useMutation(api.mandala.start);
  return useCallback(async (practiceId: string) => { await start({ practiceId, rulesAccepted: true }); }, [start]);
}
export function useSeasons() { return useQuery(api.itihasa.seasons, {}); }
export function useSeasonEpisodes(seasonId: string) { return useQuery(api.itihasa.seasonEpisodes, { seasonId }); }
export function useEpisode(id: string | undefined) { return useQuery(api.itihasa.episode, id ? { id } : 'skip'); }
/** MHB-06 / MHB-11: Explorers resume from the phone; an account resumes from Convex after the phone copy is sent up once. */
export function useContinueReading() {
  const { canUsePersonalFeatures: allowed } = useSession();
  useSendDeviceReading(allowed);
  const device = useDeviceReading();
  const value = useQuery(api.itihasa.continueReading, allowed ? {} : 'skip');
  const guest = useMemo(() => device.ready ? mockReadingProgressFor(device.lastEpisodeId, device.positions) : undefined, [device]);
  return allowed ? value : guest;
}
export function useReadingPosition(episodeId: string | undefined) {
  const { canUsePersonalFeatures: allowed } = useSession();
  const device = useDeviceReading();
  const value = useQuery(api.itihasa.readingPosition, allowed && episodeId ? { episodeId } : 'skip');
  if (allowed) return value;
  return device.ready ? (episodeId ? device.positions[episodeId] ?? 0 : 0) : undefined;
}
export function useSaveReadingPosition() {
  const save = useMutation(api.itihasa.saveReadingPosition);
  const { canUsePersonalFeatures: allowed } = useSession();
  return useCallback(async (episodeId: string, progress: number) => {
    if (allowed) await save({ episodeId, progress }); else await saveDeviceReading(episodeId, progress);
  }, [save, allowed]);
}
let deviceReadingSent = false;
/** After sign-in, the Explorer's progress joins the account (oldest first, so the last one read stays the resume card). */
function useSendDeviceReading(allowed: boolean) {
  const save = useMutation(api.itihasa.saveReadingPosition);
  const device = useDeviceReading();
  useEffect(() => {
    if (!allowed || !device.ready || deviceReadingSent || !device.lastEpisodeId) return;
    deviceReadingSent = true;
    const ids = deviceReadingOrder().reverse();
    void (async () => {
      try { for (const id of ids) await save({ episodeId: id, progress: device.positions[id] ?? 0 }); await clearDeviceReading(); }
      catch { deviceReadingSent = false; }
    })();
  }, [allowed, device, save]);
}
export function useEvents(limit?: number) {
  const rows = useQuery(api.sangha.events, { limit });
  return useMemo(() => rows?.filter(isActualEvent), [rows]);
}
export function useRegisterForEvent() {
  const register = useMutation(api.sangha.register);
  const unregister = useMutation(api.sangha.unregister);
  return useCallback(async (eventId: string, going = true) => { await (going ? register : unregister)({ eventId }); }, [register, unregister]);
}
export function useVibhagas() { return useQuery(api.sangha.vibhagas, {}); }
export function usePathways() { return useQuery(api.sangha.pathways, {}); }
export function useVibhaga(id: string | undefined) { return useQuery(api.sangha.vibhaga, id ? { id } : 'skip'); }
export function usePathway(id: string | undefined) { return useQuery(api.sangha.pathway, id ? { id } : 'skip'); }
export function useVolunteerSignup() {
  const apply = useMutation(api.sangha.volunteerApply);
  return useCallback(async (input: VolunteerSignup) => { await apply({ ...input, phone: phoneWithCountryCode(input.phone), message: '', consentVersion: 'volunteer-v1' }); }, [apply]);
}
export function useContactInfo() { return useQuery(api.sangha.contactInfo, {}); }
export function useParampara() { return useQuery(api.sangha.parampara, {}); }
export function useDonationOptions() { return useQuery(api.dana.purposes, {}); }
/** Razorpay one-time gift: `start` returns the payment page; `check` asks Razorpay and settles the donation. */
export type PaymentStatus = 'pending' | 'success' | 'failed';
export function usePayDonation(): { start: (input: { amount: number; causeId: string }) => Promise<{ donationId: string; url: string }>; check: (id: string) => Promise<PaymentStatus> } | null {
  const start = useAction(api.payments.startDonation); const check = useAction(api.payments.checkDonation);
  return useMemo(() => ({
    start: (input: { amount: number; causeId: string }) => start(input),
    check: (id: string) => check({ id: id as Id<'donations'> }),
  }), [start, check]);
}
/** Server state of one gift (reactive, so a webhook settling it updates the screen). undefined while loading. */
export function useDonationStatus(id: string | undefined) {
  return useQuery(api.dana.donation, id && !id.startsWith('give-') ? { id: id as Id<'donations'> } : 'skip');
}
export function useCreateDonation() {
  const create = useMutation(api.dana.createDonation);
  const attempt = useRef<{ key: string; id: string } | null>(null);
  return useCallback(async (input: { amount: number; purposeId: string }) => {
    const key = JSON.stringify(input);
    if (!attempt.current || attempt.current.key !== key) attempt.current = { key, id: `${Date.now()}-${Math.random().toString(36).slice(2)}` };
    const result = await create({ ...input, clientRequestId: attempt.current.id });
    if (result.status !== 'pending') attempt.current = null;
    return result;
  }, [create]);
}
export function useExternalLinks(): import('./types').ExternalLinks | null | undefined {
  const links = useQuery(api.wisdom.externalLinks, {});
  return useMemo(() => links ? { ...links, ...libraryLinks } : links, [links]);
}
export function useOpenWhatsApp() {
  const links = useExternalLinks();
  return useMemo(() => async () => { if (links?.whatsapp) await Linking.openURL(links.whatsapp); }, [links]);
}

export function useCurrentTime() { return useClock(); }

export function useDonationResult(id: string | undefined) {
  const { canUsePersonalFeatures: allowed } = useSession();
  return useQuery(api.dana.donation, allowed && id ? { id: id as Id<'donations'> } : 'skip');
}

// v14 contract. Guests keep the daily answer on this device; account state is server-owned.
export function useTodayYaksha(): import('./types').TodayYaksha | null | undefined {
  const result = useQuery(api.v14.todayYaksha, {});
  const { isSignedIn } = useSession();
  const guest = useGuestYakshaAnswers();
  return useMemo(() => !result ? result : ({ question: { ...result.question, distractors: result.question.distractors }, state: !isSignedIn && guest[result.question.dayKey]?.questionId === result.question.id ? guest[result.question.dayKey] : result.state }), [result, isSignedIn, guest]);
}
export function useAnswerYaksha() {
  const save = useMutation(api.v14.answerYaksha); const today = useTodayYaksha(); const { isSignedIn } = useSession();
  return useCallback(async (choice: string | null) => {
    if (isSignedIn) { await save({ choice }); return; }
    if (!today) throw new Error('No question today.');
    const q = today.question;
    if (choice !== null && ![q.answer, ...q.distractors].includes(choice)) throw new Error('Choose one of today’s answers.');
    await saveGuestYakshaAnswer(q.dayKey, { questionId: q.id, choice, revealed: true, correct: choice === null ? null : choice === q.answer });
  }, [save, today, isSignedIn]);
}
export function useGunaResult() {
  const { canUsePersonalFeatures: allowed } = useSession(); const result = useQuery(api.v14.gunaResult, allowed ? {} : 'skip'); return allowed ? result : null;
}
export function useSaveGunaResult() {
  const save = useMutation(api.v14.saveGunaResult); return useCallback(async (result: import('./types').GunaResult) => { await save({ result }); }, [save]);
}
export function useGunaPrompt(): import('./types').GunaPrompt | undefined {
  const { canUsePersonalFeatures: allowed } = useSession();
  const state = useQuery(api.v14.gunaPrompt, allowed ? {} : 'skip'); const save = useMutation(api.v14.setGunaPrompt);
  const setState = useCallback(async (state: import('./types').GunaPromptState) => { await save({ state }); }, [save]);
  return useMemo(() => allowed && state === undefined ? undefined : { state: state ?? 'unseen', setState, markLater: () => setState('later'), markDone: () => setState('done') }, [allowed, state, setState]);
}
export function useSeries() { return useQuery(api.v14.series, {}); }
export function useSeriesById(id: string | undefined) { const result = useQuery(api.v14.seriesById, id ? { id } : 'skip'); return id ? result : null; }
export function useSeriesAccess(seriesId: string) {
  const { canUsePersonalFeatures: allowed } = useSession(); const result = useQuery(api.v14.seriesAccess, allowed ? { seriesId } : 'skip'); return allowed ? result : false;
}
export function usePracticeUnlocks() { return useQuery(api.v14.practiceUnlocks, {}); }
export function useSetMockPracticeUnlock() { return useCallback(async (_unlocked: boolean) => { throw new Error('Practice unlock toggles are available only in mock mode.'); }, []); }
export function useVakyamCatalogue(theme?: VakyamTheme) { return useQuery(api.wisdom.catalogue, { theme }); }

// ───────────────────────────── Round 2: meditation access and reflection notes ─────────────────────────────

export function useMeditationAccess(): import('./types').MeditationAccess | undefined { return useQuery(api.meditation.myAccess, {}); }
export function useRegisterForMeditation() {
  const register = useMutation(api.meditation.register);
  return useCallback(async (practice: import('./types').MeditationPractice, form: import('./types').MeditationRegistration) => register({ practice, form }), [register]);
}
/** Approval happens in the backend by authorised staff; the live app never advances access itself. */
export function useDemoAdvanceMeditation() { return useCallback(async (_practice: import('./types').MeditationPractice) => { throw new Error('Practice access is approved by Mahagathe staff.'); }, []); }
export function useReflectionNote(episodeId: string | undefined): import('./types').ReflectionNote | null | undefined {
  const { canUsePersonalFeatures: allowed } = useSession();
  const note = useQuery(api.itihasa.reflectionNote, allowed && episodeId ? { episodeId } : 'skip');
  return allowed && episodeId ? note : null;
}
export function useSaveReflectionNote() {
  const save = useMutation(api.itihasa.saveReflectionNote);
  return useCallback(async (episodeId: string, text: string) => { await save({ episodeId, text }); }, [save]);
}
/** R2-REG-01: name from the profile; phone and email from the Clerk account. */
export function useContactPrefill(): import('./types').ContactPrefill | undefined {
  const { profile } = useLiveSession();
  const { isLoaded, user } = useUser();
  return useMemo(() => {
    if (profile === undefined || !isLoaded) return undefined;
    // The mobile saved at sign-in comes first; Clerk's phone (older phone sign-ins) is the fallback.
    const phone = profile?.phone ?? user?.primaryPhoneNumber?.phoneNumber ?? '';
    const digits = phone.replace(/\D/g, '');
    return { fullName: profile?.displayName ?? user?.fullName ?? '', mobile: digits.startsWith('91') && digits.length === 12 ? digits.slice(2) : digits.length === 10 ? digits : '', email: user?.primaryEmailAddress?.emailAddress ?? '' };
  }, [profile, isLoaded, user]);
}

/** NEW-01 / NEW-03: Sangha forms reach the team, tagged by form. */
export function useSubmitSanghaForm() {
  const submit = useMutation(api.sangha.submitForm);
  return useCallback(async (tag: 'sangha-programme' | 'sangha-community', form: import('./types').SanghaFormInput, programmeId?: string) => {
    await submit({ tag, form, consent: true, ...(programmeId ? { programmeId } : {}) });
  }, [submit]);
}

// ───────────────────────────── Saved items and earlier forms ─────────────────────────────

const EMPTY_SAVED: { kind: 'vakyam' | 'episode'; id: string; savedAt: string }[] = [];
/** Saved Vākyams and episodes from the account, so they survive restarts and new phones. */
export function useSavedItems() {
  const { canUsePersonalFeatures: allowed } = useSession();
  const rows = useQuery(api.wisdom.savedItems, allowed ? {} : 'skip');
  return useMemo(() => rows ? rows.map(r => ({ kind: r.kind, id: r.id, savedAt: new Date(r.savedAt).toISOString() })) : EMPTY_SAVED, [rows]);
}
type SavedArgs = { kind: 'vakyam' | 'episode'; id: string; saved: boolean };
/** Shows a save or removal at once, before the server confirms it. */
function savedOptimistic(store: import('convex/browser').OptimisticLocalStore, { kind, id, saved }: SavedArgs) {
  const rows = store.getQuery(api.wisdom.savedItems, {});
  if (!rows) return;
  const rest = rows.filter(r => !(r.kind === kind && r.id === id));
  store.setQuery(api.wisdom.savedItems, {}, saved ? [{ kind, id, savedAt: Date.now() }, ...rest] : rest);
}
export function useSetSavedItem() {
  const set = useMutation(api.wisdom.setSaved).withOptimisticUpdate(savedOptimistic);
  return useCallback((kind: 'vakyam' | 'episode', id: string, saved: boolean) => { void set({ kind, id, saved }).catch(() => {}); }, [set]);
}
/** Programmes this account has already registered for, and whether it applied to the community. */
export function useMySanghaForms() {
  const { canUsePersonalFeatures: allowed } = useSession();
  return useQuery(api.sangha.myForms, allowed ? {} : 'skip') ?? null;
}

/** Gifts kept on the account, so receipts are still there after a restart. */
export function useMyDonations() {
  const { canUsePersonalFeatures: allowed } = useSession();
  return useQuery(api.dana.myDonations, allowed ? {} : 'skip') ?? null;
}
