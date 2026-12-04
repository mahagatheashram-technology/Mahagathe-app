/**
 * Domain types: the contract between screens (src/app, src/features) and the data layer.
 * Shapes follow PRD v0.3 "Data entities and permissions" plus what the v3 mocks display.
 * Changing a type here is a cross-team change: call it out in your PR.
 */

export type Id = string;

export type AgeBand = 'under13' | '13-17' | '18-24' | '25-44' | '45-64' | '65plus' | 'unspecified';
export const AGE_BANDS: { value: AgeBand; label: string }[] = [
  { value: 'under13', label: 'Under 13' },
  { value: '13-17', label: '13–17' },
  { value: '18-24', label: '18–24' },
  { value: '25-44', label: '25–44' },
  { value: '45-64', label: '45–64' },
  { value: '65plus', label: '65+' },
  { value: 'unspecified', label: 'Prefer not to say' },
];
export const isMinor = (b: AgeBand) => b === 'under13' || b === '13-17';

export type Role = 'sadhaka' | 'student' | 'parent' | 'volunteer' | 'donor';
export type Language = 'en' | 'te' | 'hi';

export type AuthProvider = 'google' | 'apple';
export type SessionStatus = 'loading' | 'signedOut' | 'guest' | 'signedIn';

/** Authentication and consent are separate permissions in both backends. */
export type Session = {
  status: SessionStatus;
  isSignedIn: boolean;
  canUsePersonalFeatures: boolean;
  /** Phone OTP. Kept for later: SMS needs a paid Clerk plan, so the sheet does not offer it yet. */
  sendOtp: (phone: string) => Promise<void>;
  /** Sends a 6-digit code by email; `verifyOtp` checks it. */
  sendEmailCode: (email: string) => Promise<void>;
  /** Checks the code from whichever of `sendOtp` / `sendEmailCode` ran last. */
  verifyOtp: (code: string) => Promise<boolean>;
  /** Google or Apple in a browser sheet. `cancelled` when the person closes it. */
  signInWithProvider: (provider: AuthProvider) => Promise<'complete' | 'cancelled'>;
  continueAsGuest: () => void;
  signOut: () => Promise<void>;
};

export type Profile = {
  id: Id;
  displayName: string;
  phoneMasked: string; // "+91 ••••• ••210"; empty for email, Google and Apple accounts
  /** "ra••••@gmail.com" when the account signed in with email, Google or Apple. */
  emailMasked?: string;
  ageBand: AgeBand | null;
  roles: Role[];
  language: Language;
  reminderTime: string | null; // "06:00" local
  /** P-04: minors need guardian consent before any data is stored. */
  guardianConsent: 'notRequired' | 'pending' | 'granted';
  enrolled: boolean; // Samatha / Dhyānbāri enrollment (server-checked, S-04)
};

export type NotificationPrefs = {
  practiceReminder: boolean;
  dailyVakyam: boolean;
  registeredEvents: boolean;
};

export type VakyamTheme = 'inner-life' | 'work' | 'family' | 'conduct';
export const THEME_LABELS: Record<VakyamTheme, string> = {
  'inner-life': 'Inner life',
  work: 'Work',
  family: 'Family',
  conduct: 'Conduct',
};

export type Vakyam = {
  id: Id;
  /** Related previews may await publication; omit id until the detail is approved. */
  related?: { id?: Id; text: string; date: string }[];
  text: string;
  meaning: string; // "In simple words"
  theme: VakyamTheme;
  verbatim: boolean; // false = paraphrase (W-03, C-4)
  attribution: string; // shown only when source verified
  source: { title: string; detail: string };
  date: string; // ISO date it is the "Vākyam of the day"
};

export type ThemeSummary = { theme: VakyamTheme; label: string; count: number };

export type PracticeAccess = 'free' | 'enrolled';
export type Practice = {
  id: Id;
  title: string;
  subtitle: string; // "Preparation · guide and audio"
  description: string;
  durationSec: number;
  access: PracticeAccess;
  /** Undefined for restricted practices when the user is not enrolled (T-04: never expose URL). */
  audioUrl?: string;
  preparation: string[];
  order: number;
};

export type MandalaDayState = 'sat' | 'missed' | 'today' | 'future';
export type Mandala = {
  id: Id;
  practiceId: Id;
  practiceTitle: string;
  startDate: string; // ISO
  currentDay: number; // 1..40
  days: MandalaDayState[]; // length 40
  /** Completed sittings, independent of elapsed calendar days (0–40). */
  sittingsDone: number;
  /** ISO timestamp or calendar date of the most recent sitting; null before the first. */
  lastSittingAt: string | null;
  daysSat: number;
  streak: number;
  todayComplete: boolean;
};

export type GroupCount = {
  todayCount: number; // "318 sādhakas have sat today"
  cycleSittings: number; // "14,206 sittings in this Mandala cycle"
};

export type Season = {
  id: Id;
  number: number; // parva number 1..18
  roman: string; // "I"
  name: string; // "Ādi"
  devanagari: string; // "आदि"
  title: string; // "Ādi Parva"
  blurb: string;
  episodeCount: number;
  status: 'published' | 'coming';
};

export type EpisodeSummary = { id: Id; seasonId: Id; number: number; title: string; readMinutes: number };

export type Episode = EpisodeSummary & {
  seasonTitle: string;
  totalInSeason: number;
  boriRange: string; // "Ādi 1.1–15"
  paragraphs: string[];
  reflection: string;
  questions: { id: Id; prompt: string; options: string[]; answerIndex: number; explanation: string }[];
  nextEpisodeId: Id | null;
};

export type ReadingProgress = {
  episode: EpisodeSummary & { seasonTitle: string; seasonDevanagari: string; seasonRoman: string };
  progress: number; // 0..1
  minutesLeft: number;
};

export type EventItem = {
  id: Id;
  title: string;
  startsAt: string; // ISO
  place: string; // "Mahagathe Ashram" | "Online"
  timeLabel: string; // "All day" | "6:30 AM IST"
  eligibility: string; // "Open to all" | "Enrolled sādhakas" | "Ages 13–24"
  placesLeft: number | null;
  imageKey?: PhotoKey;
  vibhagaId?: Id;
  /** The program (Pathway) this gathering belongs to, e.g. 'yuva'. Optional: most events have none. */
  pathwayId?: Id;
  registered: boolean;
};

export type PhotoKey = 'abhyudaya' | 'adhyaya' | 'ayuri' | 'bhandara' | 'samriddhi';

export type Vibhaga = { id: Id; name: string; tagline: string; photo: PhotoKey; about: string; vibhaga: string };
export type Pathway = { id: Id; name: string; about: string };

export type Parampara = {
  guru: { name: string; title: string; lineage: string; bio: string };
  lineage: { label: string; name: string; present?: boolean }[];
  milestones: { year: string; text: string }[];
};

export type DonationPurpose = { id: Id; name: string; tagline: string };
export type DonationResult = { id: Id; status: 'success' | 'failed' | 'pending'; amount: number; purposeName: string; receiptRef?: string };

export type SmallStep = { text: string };

/** W-14: result of searching published Wisdom content. */
export type WisdomSearchResult = {
  vakyams: Vakyam[];
  episodes: (EpisodeSummary & { seasonTitle: string; boriRange: string })[];
};

/** G-06: consent-first volunteer sign-up for a vibhaga. `consent` must be true. */
export type VolunteerSignup = { vibhagaId: Id; name: string; phone: string; consent: boolean };

/** Official contact shown in the About sheet. Placeholder until approved (D-21). */
export type ContactInfo = { legalName: string; address: string; phone: string; email: string };

/** v14 daily riddle, keyed to the IST calendar day. */
export type YakshaQuestion = { id: Id; dayKey: string; question: string; answer: string; distractors: string[]; reference: string; meaning: string; approved: boolean };
export type YakshaState = { questionId: Id; choice: string | null; revealed: boolean; correct: boolean | null };
export type TodayYaksha = { question: YakshaQuestion; state: YakshaState };
export type Guna = 'sattva' | 'rajas' | 'tamas';
export type GunaResult = { scores: Record<Guna, number>; percents: Record<Guna, number>; dominant: Guna; secondary: Guna; profileType: 'dominant' | 'dual' | 'balanced'; answers: Record<string, number>; takenAt: number };
export type GunaPromptState = 'unseen' | 'later' | 'done';
export type GunaPrompt = { state: GunaPromptState; setState: (state: GunaPromptState) => Promise<void>; markLater: () => Promise<void>; markDone: () => Promise<void> };
export type PracticeUnlocks = { dhyanbhaari: boolean };
export type SeriesPart = { number: number; title: string; when?: string; locked?: boolean; free?: boolean; seasonId?: Id; episodeIds?: Id[] };
export type Series = { id: Id; titleDev: string; title: string; color: string; motif: 'wheel' | 'bow' | 'ash' | 'yantra'; description: string; status: 'reading' | 'upcoming' | 'free-first'; parts: SeriesPart[] };
export type Program = Pathway & { titleDev: string; tagline: string; featured: boolean; ageRange?: string };
export type VakyamMonth = { month: string; label: string; vakyams: Vakyam[] };

/** Public app links; saptagita opens the sibling app's registered scheme, saptagitaWeb is the store fallback. */
export type ExternalLinks = { youtube: string; podcast: string; whatsapp: string; saptagita: string; saptagitaWeb: string };
/** Device-local interest flag; does not schedule push delivery. */
export type SeriesNotification = { enabled: boolean | undefined; setEnabled: (enabled: boolean) => Promise<void> };
