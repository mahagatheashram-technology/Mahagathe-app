/**
 * In-memory store for MOCK MODE (no Convex/Clerk keys). Makes every mock interaction
 * work in Expo Go: sign-in, profile setup, register, mandala completion, donations.
 * General demo state resets on reload; v14 account state is restored separately by hooks.mock.
 */
import { useSyncExternalStore } from 'react';

import * as fx from './fixtures';
import type { SavedItem } from './v17/wisdom';
import type { MeditationAccess, GunaResult, GunaPromptState, PracticeUnlocks, YakshaState, DonationResult, Mandala, NotificationPrefs, Profile, SessionStatus } from './types';

export type MockState = {
  accountStorageKey: string | null;
  gunaResult: GunaResult | null;
  gunaPrompt: GunaPromptState;
  practiceUnlocks: PracticeUnlocks;
  /** Round 2: meditation access states (in a live build only staff change these). */
  meditation: MeditationAccess;
  /** Round 2: private reflection notes, episode id → text. */
  reflectionNotes: Record<string, string>;
  seriesAccess: string[];
  yakshaAnswers: Record<string, YakshaState>;
  session: SessionStatus;
  pendingIdentifier: string | null;
  profile: Profile | null;
  prefs: NotificationPrefs;
  registeredEventIds: string[];
  mandala: Mandala | null;
  /** Mock audit dates beyond the legacy first-40-calendar-day grid. */
  mandalaCompletionDays: string[];
  lastCountedSittingDay: string | null;
  groupTodayCount: number;
  groupCycleSittings: number;
  savedVakyamIds: string[];
  /** v17: saved Vākyams and episodes; device-local for guests. */
  savedItems: SavedItem[];
  /** v17: Gunometer answers so far (question id → 1–5), kept until the quiz completes. */
  gunaProgress: Record<string, number>;
  readingPositions: Record<string, number>; // episodeId -> 0..1
  lastEpisodeId: string | null;
  donations: DonationResult[];
};

// The demo run is dated back from today so the zero-key app always shows a live, unbroken Mandala.
const demoDay = (offset: number) => new Date(Date.now() + 330 * 60_000 + offset * 86400000).toISOString().slice(0, 10);
const initialMandala: Mandala = {
  id: 'mandala-1',
  practiceId: 'intro-samatha',
  practiceTitle: 'Samatha Meditation',
  startDate: demoDay(-11),
  currentDay: 12,
  days: fx.mandalaDays,
  daysSat: fx.mandalaDays.filter((d) => d === 'sat').length,
  sittingsDone: fx.mandalaDays.filter((d) => d === 'sat').length,
  lastSittingAt: demoDay(-1),
  streak: 11,
  todayComplete: false,
};

let state: MockState = {
  accountStorageKey: null, gunaResult: null, gunaPrompt: 'unseen', practiceUnlocks: { dhyanbhaari: false }, seriesAccess: [], yakshaAnswers: {},
  meditation: { samatha: 'none', dhyanbhaari: 'none', dhyanbhaariEligible: false }, reflectionNotes: {},
  session: 'signedOut',
  pendingIdentifier: null,
  profile: null,
  prefs: { practiceReminder: true, dailyVakyam: false, registeredEvents: true },
  registeredEventIds: fx.events.filter((e) => e.registered).map((e) => e.id),
  mandala: initialMandala,
  mandalaCompletionDays: [],
  lastCountedSittingDay: null,
  groupTodayCount: fx.groupCount.todayCount,
  groupCycleSittings: fx.groupCount.cycleSittings,
  savedVakyamIds: [], savedItems: [], gunaProgress: {},
  // Reading progress lives on the phone (readingDevice.ts): a new Explorer starts at episode 1.
  readingPositions: {},
  lastEpisodeId: null,
  donations: [],
};

let sessionGeneration = 0;
export const getMockSessionGeneration = () => sessionGeneration;

const listeners = new Set<() => void>();

export function getState() {
  return state;
}

export function setState(updater: (s: MockState) => Partial<MockState>) {
  state = { ...state, ...updater(state) };
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useMockState<T>(selector: (s: MockState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state), () => selector(state));
}

/** Simulated network latency so loading states are exercised. */
export const delay = (ms = 350) => new Promise((r) => setTimeout(r, ms));

/** Clear account-scoped state; anonymous group totals are deliberately retained. */
export function clearMockUserData() {
  sessionGeneration++;
  setState(() => ({ accountStorageKey: null, gunaResult: null, gunaPrompt: 'unseen', practiceUnlocks: { dhyanbhaari: false }, seriesAccess: [], yakshaAnswers: {}, session: 'signedOut', pendingIdentifier: null, profile: null,
    meditation: { samatha: 'none', dhyanbhaari: 'none', dhyanbhaariEligible: false }, reflectionNotes: {},
    prefs: { practiceReminder: false, dailyVakyam: false, registeredEvents: true },
    registeredEventIds: [], mandala: null, mandalaCompletionDays: [], lastCountedSittingDay: null, savedVakyamIds: [], savedItems: [], gunaProgress: {}, readingPositions: {},
    lastEpisodeId: null, donations: [],
  }));
}
