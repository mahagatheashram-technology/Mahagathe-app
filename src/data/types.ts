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
  /** The sign-in account's own photo (Google), for the avatar. Absent when there is none. */
  photoUrl?: string;
  /** Whether a mobile is on file. Adults are asked for one after sign-in. */
  hasPhone?: boolean;
  /** The owner's own mobile, E.164 (live only), to fill in forms. */
  phone?: string;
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
/** Keys are stable ids; labels follow the delivered themes (W-THEME): Self, Work, Relationships, Dharma. */
export const THEME_LABELS: Record<VakyamTheme, string> = {
  'inner-life': 'Self',
  work: 'Work',
  family: 'Relationships',
  conduct: 'Dharma',
};

/** "Looking for help with…" topics (W-THEME, copy S17.06). */
export type HelpTopic = 'finding-peace' | 'work-pressure' | 'relationship-challenges' | 'making-decisions';
export const HELP_TOPIC_LABELS: Record<HelpTopic, string> = {
  'finding-peace': 'Finding Peace',
  'work-pressure': 'Work Pressure',
  'relationship-challenges': 'Relationship Challenges',
  'making-decisions': 'Making Decisions',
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
  /** Delivered repository fields (02 Guru Vākyams). Optional so older rows still type-check. */
  day?: number;
  helpTopic?: HelpTopic;
  /** Silent Mananam timer length: 3, 5 or 7 minutes. */
  practiceMinutes?: number;
  /** Editorial status as delivered, e.g. "Editorially approved; reviewer pending". */
  reviewStatus?: string;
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
  /** MHB-03: the episode before this one (across parvas), null on the first. Optional for older rows. */
  previousEpisodeId?: Id | null;
  /** MHB-10: true when an Explorer opens an episode past the first three; the text is withheld. */
  locked?: boolean;
  /** Delivered repository fields (04 Mahābhārata). Optional so older rows still type-check. */
  reviewStatus?: string;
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
  /** S43.01: a short description from the team. Events are informational only (S-REG). */
  description?: string;
};

export type PhotoKey = 'abhyudaya' | 'adhyaya' | 'ayuri' | 'bhandara' | 'samriddhi';
/** Photos bundled in the app only (programme heroes, About cover); not stored in Convex. */
export type AppPhotoKey = PhotoKey | 'yuva' | 'bala' | 'dhyanodaya' | 'gathering';

export type Vibhaga = { id: Id; name: string; tagline: string; /** None yet for four of the eight programmes. */ photo?: PhotoKey; about: string; vibhaga: string; /** "Our contribution" line (qualitative purpose, not verified impact). */ contribution?: string };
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
export type YakshaQuestion = {
  id: Id; dayKey: string; question: string; answer: string; distractors: string[]; reference: string; meaning: string; approved: boolean;
  /** Delivered repository fields (03 Daily Riddles). Optional so older rows still type-check. */
  /** The four choices in the delivered A–D order. */
  options?: string[];
  /** Day in the 60-day cycle, 1-based. */
  dayNumber?: number;
  /** Relevant Sanskrit excerpt (draft; verify against BORI before launch). */
  sanskrit?: string;
  /** "Think about it" line. */
  reflection?: string;
  reviewStatus?: string;
};
export type YakshaState = { questionId: Id; choice: string | null; revealed: boolean; correct: boolean | null };
export type TodayYaksha = { question: YakshaQuestion; state: YakshaState };
export type Guna = 'sattva' | 'rajas' | 'tamas';
export type GunaResult = { scores: Record<Guna, number>; percents: Record<Guna, number>; dominant: Guna; secondary: Guna; profileType: 'dominant' | 'dual' | 'balanced'; answers: Record<string, number>; takenAt: number };
export type GunaPromptState = 'unseen' | 'later' | 'done';
export type GunaPrompt = { state: GunaPromptState; setState: (state: GunaPromptState) => Promise<void>; markLater: () => Promise<void>; markDone: () => Promise<void> };
export type PracticeUnlocks = { dhyanbhaari: boolean };

/** Round 2 R2-MED: the gated practices and their server-authoritative access states. */
export type MeditationPractice = 'samatha' | 'dhyanbhaari';
export type MeditationStatus = 'none' | 'registered' | 'attendancePending' | 'awaitingApproval' | 'approved';
export type MeditationAccess = {
  samatha: MeditationStatus; dhyanbhaari: MeditationStatus;
  /** R2-MED-03: the Samatha Mandala is complete, so Dhyanbhaari registration is open. */
  dhyanbhaariEligible: boolean;
};
/** R2-REG: the meditation registration form. Email is optional. */
export type MeditationRegistration = { name: string; phone: string; email?: string; city: string };
/** R2-MHB-02: a Bandhu's private note on one episode. */
export type ReflectionNote = { text: string; updatedAt: number };
export type SeriesPart = { number: number; title: string; when?: string; locked?: boolean; free?: boolean; seasonId?: Id; episodeIds?: Id[] };
export type Series = { id: Id; titleDev: string; title: string; color: string; motif: 'wheel' | 'bow' | 'ash' | 'yantra'; description: string; status: 'reading' | 'upcoming' | 'free-first'; parts: SeriesPart[] };
export type Program = Pathway & { titleDev: string; tagline: string; featured: boolean; ageRange?: string; /** "What we do" paragraph. */ whatWeDo?: string; /** e.g. "Parents or guardians register on behalf of their children." */ parentNote?: string };
export type VakyamMonth = { month: string; label: string; vakyams: Vakyam[] };

/** Public app links; saptagita opens the sibling app's registered scheme, saptagitaWeb is the store fallback. */
export type ExternalLinks = { youtube: string; podcast: string; whatsapp: string; saptagita: string; saptagitaWeb: string };
/** Device-local interest flag; does not schedule push delivery. */
export type SeriesNotification = { enabled: boolean | undefined; setEnabled: (enabled: boolean) => Promise<void> };
/** R2-REG-01: what a registration form can fill in from the signed-in account. Empty strings when unknown. */
export type ContactPrefill = { fullName: string; mobile: string; email: string };
/** Which form a registration came from. Stored on every row and shown as a tag on the form. */
export type FormTag = 'samatha-meditation' | 'dhyanbhaari' | 'sangha-programme' | 'sangha-community';
export type SanghaFormInput = { fullName: string; age: number; mobile?: string; email?: string; city: string; guardianName?: string; guardianMobile?: string };
