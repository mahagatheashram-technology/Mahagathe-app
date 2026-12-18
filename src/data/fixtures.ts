/**
 * App content for the mock data layer and the Convex seed.
 * Guru Vākyams, daily riddles and Mahābhārata episodes come verbatim from the content team's
 * December 2026 delivery (generated into ./content by scripts/content/import_content.py).
 * Screen copy marked "Approved editorial" in the delivery is used as is. Everything still
 * pending stays a [placeholder] so screens show a dashed Slot (PRD D-21, C-1).
 */
import type {
  DonationPurpose,
  Episode,
  EventItem,
  GroupCount,
  MandalaDayState,
  Parampara,
  Program,
  Series,
  YakshaQuestion,
  Practice,
  Season,
  SmallStep,
  ThemeSummary,
  Vakyam,
  Vibhaga,
  ContactInfo,
} from './types';
import { THEME_LABELS } from './types';
import { deliveredVakyams } from './content/vakyams';
import { deliveredRiddles } from './content/riddles';
import { PARVAS, deliveredEpisodes } from './content/mahabharata';
import { splitIntoParagraphs } from './paragraphs';

const MAHAMUNI = 'Venerable Mahamuni';
/** Attribution line as delivered (copy S11.06 / S17.11 / S37.03). */
export const MAHAMUNI_ATTRIBUTION = 'Venerable Mahamuni Sritha Mahagatha';

/** Day 1 of the daily cycles. The launch date is not decided; change it here when it is. */
export const CONTENT_DAY_ONE = '2026-12-01';
const addDays = (iso: string, n: number) => new Date(Date.parse(`${iso}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
const longDate = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

/** The 40 delivered Guru Vākyams (02). Day N is published on CONTENT_DAY_ONE + N − 1. */
export const vakyams: Vakyam[] = deliveredVakyams.map(v => ({
  id: v.id,
  text: v.text,
  meaning: v.meaning,
  theme: v.theme,
  verbatim: v.verbatim,
  attribution: MAHAMUNI_ATTRIBUTION,
  source: {
    title: v.collection,
    // Document dates are not confirmed talk dates (editorial guidelines §3): say so, and infer nothing.
    detail: `Document dated ${longDate(v.documentDate)} (not a confirmed talk date) · Talk title not specified · Review: ${v.reviewedBy ? `${v.reviewedBy}, ${v.reviewDate}` : 'reviewer pending'}`,
  },
  date: addDays(CONTENT_DAY_ONE, v.day - 1),
  day: v.day,
  helpTopic: v.helpTopic,
  practiceMinutes: v.practiceMinutes,
  reviewStatus: v.reviewStatus,
}));

export const themeSummaries: ThemeSummary[] = (['inner-life', 'work', 'family', 'conduct'] as const).map(theme => ({
  theme, label: THEME_LABELS[theme], count: vakyams.filter(v => v.theme === theme).length,
}));

export const practices: Practice[] = [
  {
    id: 'intro-samatha',
    title: 'Samatha Meditation',
    subtitle: 'Guided meditation',
    description: 'Dedicate time to understanding yourself and being present to existence.',
    durationSec: 432,
    access: 'free',
    audioUrl: undefined, // approved audio not yet supplied; player runs a silent timer in mock mode
    preparation: [
      'Sit quietly with your spine upright.',
      'Silence your phone and set aside distractions.',
      'Gently close your eyes and follow the guidance.',
    ],
    order: 0,
  },
  { id: 'dhyanbhaari', title: 'Dhyanbhaari', subtitle: 'Learned in person', description: '[Practice instructions, as approved]', durationSec: 0, access: 'enrolled', preparation: [], order: 1 },
];

/** Demo Mandala on day 12: days 1–11 sat in a row (D-23: a missed day would start it again). */
export const mandalaDays: MandalaDayState[] = Array.from({ length: 40 }, (_, i) => {
  const d = i + 1;
  if (d < 12) return 'sat';
  if (d === 12) return 'today';
  return 'future';
});

export const groupCount: GroupCount = { todayCount: 318, cycleSittings: 14206 };

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII'];
/** Season blurbs were never delivered; only Ādi keeps the line it had. */
const SEASON_BLURB: Record<string, string> = { adi: 'The beginning: the bard at Naimiṣa, the serpent sacrifice and the Kuru line.' };

/** All 18 parvas of the delivered episode bank (04). The launch subset is still open (W-MBH). */
export const seasons: Season[] = PARVAS.map((p, i) => ({
  id: p.id, number: i + 1, roman: ROMAN[i], name: p.name, devanagari: p.devanagari, title: `${p.name} Parva`,
  blurb: SEASON_BLURB[p.id] ?? '', episodeCount: deliveredEpisodes.filter(e => e.parva === p.key).length, status: 'published',
}));

/** Ids stay `<parva>-e<n>` (n within the parva), so `adi-e1` is still the first episode. */
const episodeId = (parvaKey: string, n: number) => `${PARVAS.find(p => p.key === parvaKey)!.id}-e${n}`;
const numberInParva = (index: number) => deliveredEpisodes.slice(0, index + 1).filter(e => e.parva === deliveredEpisodes[index].parva).length;

/** The 100 delivered episodes (04), in order. Quiz questions were not delivered, so there are none. */
export const episodes: Episode[] = deliveredEpisodes.map((e, i) => {
  const parva = PARVAS.find(p => p.key === e.parva)!;
  const n = numberInParva(i);
  const next = deliveredEpisodes[i + 1]; const previous = deliveredEpisodes[i - 1];
  return {
    id: episodeId(e.parva, n),
    seasonId: parva.id,
    number: n,
    title: e.title,
    readMinutes: Math.max(1, Math.round(e.wordCount / 200)),
    seasonTitle: `${parva.name} Parva`,
    totalInSeason: deliveredEpisodes.filter(x => x.parva === e.parva).length,
    // The bank cites Debroy's numbered sections, not BORI chapter and verse (verification pending).
    boriRange: `${parva.name} Parva, Debroy ${e.debroySections.includes('–') ? 'sections' : 'section'} ${e.debroySections}`,
    // MHB-01: whole sentences regrouped into short paragraphs; the words are the delivery's.
    paragraphs: splitIntoParagraphs(e.story),
    reflection: e.reflection,
    questions: [],
    nextEpisodeId: next ? episodeId(next.parva, numberInParva(i + 1)) : null,
    previousEpisodeId: previous ? episodeId(previous.parva, numberInParva(i - 1)) : null,
    reviewStatus: e.reviewStatus,
  };
});

const day = (d: string) => new Date(d).toISOString();
export const events: EventItem[] = [
  { id: 'ev-sunday-sitting', title: 'Sunday group sitting', startsAt: day('2026-11-08T01:00:00Z'), place: 'Online', timeLabel: '6:30 AM IST', eligibility: 'Enrolled sādhakas', placesLeft: null, registered: false },
  { id: 'ev-yuva-class', title: 'Yuva Chetana class', startsAt: day('2026-11-14T10:30:00Z'), place: 'Mahagathe Ashram', timeLabel: '4 PM', eligibility: 'Ages 13–24', placesLeft: 22, pathwayId: 'yuva', registered: true },
  { id: 'ev-abhyudaya', title: 'Abhyudaya 2026', startsAt: day('2026-12-20T03:30:00Z'), place: 'Mahagathe Ashram', timeLabel: 'All day', eligibility: 'Open to all', placesLeft: 140, imageKey: 'abhyudaya', registered: false },
];

export const vibhagas: Vibhaga[] = [
  // The eight programmes on ayuri.org (18 Dec 2026), in its order and words, names without diacritics.
  // Ids of the earlier four are kept (Samriti was Samṛddhi, Aspadam was Āyuri) so existing gifts keep their cause.
  { id: 'bhandara', name: 'Bhandara', tagline: 'Food & Nutrition', photo: 'bhandara', vibhaga: '[Vibhāga, to confirm]', about: 'Rooted in the tradition of Annadāna, Bhandara works to prevent malnutrition by providing nourishing meals to those who need them most—ensuring no one goes hungry and every plate is served with dignity.' },
  { id: 'prayus', name: 'Prayus', tagline: 'Healthcare', vibhaga: '[Vibhāga, to confirm]', about: 'Prayus delivers holistic healthcare through the time-honoured systems of Siddha, Ayurveda, and yoga—nurturing body and mind and making natural, accessible care a reality for every community.' },
  { id: 'samriddhi', name: 'Samriti', tagline: 'Social Upliftment & Relief', photo: 'samriddhi', vibhaga: '[Vibhāga, to confirm]', about: 'Samriti empowers communities through livelihood support, animal welfare, and everyday assistance—and stands ready to provide swift relief during major crises and natural disasters.' },
  { id: 'sampanna', name: 'Sampanna', tagline: 'Women\'s Empowerment', vibhaga: '[Vibhāga, to confirm]', about: 'Sampanna is devoted entirely to women\'s development—building skills, health, self-reliance, and self-dignity—so that every woman, including those left without support, can stand strong and independent.' },
  { id: 'adhyaya', name: 'Adhyaya', tagline: 'Education & Learning', photo: 'adhyaya', vibhaga: '[Vibhāga, to confirm]', about: 'Adhyaya opens the doors of learning across every level—from teaching basic literacy to providing advanced study kits—nurturing knowledge that transforms lives and uplifts futures.' },
  { id: 'samveshti', name: 'Samveshti', tagline: 'Sustainable Environment', vibhaga: '[Vibhāga, to confirm]', about: 'Samveshti cares for the earth through tree planting, the revival of sacred groves, soil protection, and water replenishment—restoring balance and harmony with nature.' },
  { id: 'ayuri', name: 'Aspadam', tagline: 'Shelter & Care', photo: 'ayuri', vibhaga: '[Vibhāga, to confirm]', about: 'Aspadam offers safe shelter to orphans, the abandoned, and the homeless—prioritising children and the elderly, and welcoming all who are physically unable to support themselves, with care and belonging.' },
  { id: 'ashlesha', name: 'Ashlesha', tagline: 'Psycho-Spiritual Support', vibhaga: '[Vibhāga, to confirm]', about: 'Ashlesha provides emotional and mental support through counselling and rehabilitation—healing inner wounds and restoring strength, peace, and resilience through compassionate guidance.' },
];

export const pathways: Program[] = [
  { id: 'yuva', name: 'Yuva Chetana', titleDev: 'युवा चेतना', tagline: 'Gen Z guides', featured: true, ageRange: '13–24',
    about: 'Yuva Chetana offers young Bandhus an opportunity to understand Sanātana Dharma and recognise its relevance in everyday life.',
    whatWeDo: 'Study our scriptures, engage in meaningful discussions and understand our responsibilities towards ourselves, our families and the larger existence.' },
  { id: 'bala', name: 'Bala Chetana', titleDev: 'बाल चेतना', tagline: 'For children', featured: false,
    about: 'Bala Chetana nurtures children in an environment of learning, joy and awareness, rooted in Bharatiya knowledge and traditions.',
    whatWeDo: 'Introduce children to our scriptures, Ślokas, traditions, stories and activities which nurture gratitude, forgiveness, humility and respect.',
    parentNote: 'Parents or guardians register on behalf of their children.' },
  { id: 'dhyanodaya', name: 'Dhyanodaya', titleDev: 'ध्यानोदय', tagline: 'Meditation classes', featured: false,
    about: 'Dhyanodaya introduces Bandhus to meditation as an opportunity to understand themselves and be present to existence.',
    whatWeDo: 'Learn and practise meditation under guidance, cultivate awareness and develop consistency in one’s spiritual practice.' },
];

export const parampara: Parampara = {
  guru: {
    name: MAHAMUNI_ATTRIBUTION,
    title: 'Seventieth Mahādhibhū',
    lineage: '70th Mahādhibhū · Rudra Sampradāya',
    bio: '[A short introduction to Venerable Mahamuni, as approved.]',
  },
  lineage: [
    { label: 'Founding ācārya', name: '[Name, as approved]' },
    { label: '68th Mahādhibhū', name: '[Name, as approved]' },
    { label: '69th Mahādhibhū', name: '[Name, as approved]' },
    { label: '70th Mahādhibhū · present', name: MAHAMUNI, present: true },
  ],
  milestones: [
    { year: '[Year]', text: '[Milestone, as approved]' },
    { year: '[Year]', text: '[Milestone, as approved]' },
    { year: '[Year]', text: '[Milestone, as approved]' },
  ],
};

export const donationPurposes: DonationPurpose[] = [
  // R2-DAN-01: the general Trust cause, named as the Round 2 brief gives it.
  { id: 'most-needed', name: 'Where it is needed the most', tagline: 'The Trust decides' },
  { id: 'bhandara', name: 'Bhandara', tagline: 'Food & Nutrition' },
  { id: 'prayus', name: 'Prayus', tagline: 'Healthcare' },
  { id: 'samriddhi', name: 'Samriti', tagline: 'Social Upliftment & Relief' },
  { id: 'sampanna', name: 'Sampanna', tagline: 'Women\'s Empowerment' },
  { id: 'adhyaya', name: 'Adhyaya', tagline: 'Education & Learning' },
  { id: 'samveshti', name: 'Samveshti', tagline: 'Sustainable Environment' },
  { id: 'ayuri', name: 'Aspadam', tagline: 'Shelter & Care' },
  { id: 'ashlesha', name: 'Ashlesha', tagline: 'Psycho-Spiritual Support' },
];
/** Suggested amounts were removed in the delivery (S54.07, decision GIVE): the giver enters an amount. */
export const donationPresets: number[] = [];

export const smallSteps: SmallStep[] = [{ text: 'sit quietly for two minutes before your first meal.' }];

export const contact: ContactInfo = {
  legalName: 'Mahagathe Foundation Public Charitable Trust',
  address: '[Address, as approved]',
  phone: '[Phone, as approved]',
  email: '[Email, as approved]',
};

export const links = {
  youtube: 'https://www.youtube.com/',
  podcast: 'https://www.youtube.com/',
  whatsapp: 'https://wa.me/',
};

/** The 60 delivered daily riddles (03): editorially approved, Sanskrit and verse check pending. */
export const yakshaQuestions: Omit<YakshaQuestion, 'dayKey'>[] = deliveredRiddles;
export const series: Series[] = [
  // Title and description: copy S34.01–02 (approved).
  { id: 'mahabharata', titleDev: 'महाभारत', title: 'Mahābhārata', color: '#9C3D22', motif: 'wheel', description: 'Understand Dharma through the lives, actions and choices of those who came before us. Explore the Mahābhārata through episodes based on the BORI Critical Edition.', status: 'reading', parts: seasons.map(s => ({ number: s.number, title: s.title, seasonId: s.id, episodeIds: episodes.filter(e => e.seasonId === s.id).map(e => e.id), locked: s.status !== 'published' })) },
  // Other series are "Coming soon" (NEW-12, approved); descriptions and covers are still to come. Pāśupata has no part titles (W-SERIES).
  { id: 'ramayana', titleDev: 'रामायण', title: 'Rāmāyaṇa', color: '#4C6639', motif: 'bow', description: '[Description, as approved]', status: 'upcoming', parts: ['Bāla','Ayodhyā','Araṇya','Kiṣkindhā','Sundara','Yuddha','Uttara'].map((name, i) => ({ number: i + 1, title: `${name} Kāṇḍa`, locked: true })) },
  { id: 'pashupata', titleDev: 'पाशुपत', title: 'Pāśupata Śaivism', color: '#5E5A57', motif: 'ash', description: '[Description, as approved]', status: 'upcoming', parts: [] },
  { id: 'iks', titleDev: 'भारतीय ज्ञान', title: 'Indian Knowledge Systems', color: '#9A6B12', motif: 'yantra', description: '[What the series covers, as approved.]', status: 'upcoming', parts: Array.from({ length: 5 }, (_, i) => ({ number: i + 1, title: `[Session ${i + 1} title]`, locked: true })) },
];

// Client-only additions; kept separate from the legacy Convex links seed shape.
export { libraryLinks } from './libraryLinks';

/** Retrieval tags for mock search; none until the team supplies them (never generated). */
export const wisdomSearchKeywords: Record<string, string[]> = {};

/** Related-word previews: none were delivered, so the Vākyam page shows only published words. */
export const vakyamRelatedPreviews: Record<string, NonNullable<Vakyam['related']>> = {};
