/**
 * v17 Wisdom, reading, search, Saved and Gunometer. MOCK implementation on the shared mock store;
 * the backend thread mirrors each signature in Convex.
 *
 * Guests (PRD v0.6 §4, D8 pending) can read, save and take the Gunometer: state is device-local until
 * they sign in. Query hooks return `null` for "none" and never `undefined` here because the mock is synchronous.
 */
import { useCallback, useMemo, useSyncExternalStore } from 'react';

import { vakyamDocuments } from '../content/vakyamDocuments';
import { istDay, useClock } from '../clock';
import * as fx from '../fixtures';
import { useGunaResult, useSavedItems, useSetSavedItem } from '../hooks';
import { getState, setState, useMockState } from '../mockStore';
import { persistMockV14 } from '../mockV14Persistence';
import { foldForSearch, semanticScore } from '../search';
import { HELP_TOPIC_LABELS, THEME_LABELS, type Guna, type GunaResult, type HelpTopic, type Vakyam } from '../types';
import { gunaResultFromAnswers } from '../v14';

// ───────────────────────────── Dates ─────────────────────────────

const monthDay = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' });
/** "12 November" for an ISO date or timestamp, in India time. */
export function formatDay(value: string | number): string {
  return monthDay(typeof value === 'number' ? istDay(value) : value.slice(0, 10));
}
/** "today", "yesterday" or "5 November". */
export function dayLabel(value: string | number, now = Date.now()): string {
  const day = typeof value === 'number' ? istDay(value) : value.length > 10 ? istDay(new Date(value).getTime()) : value;
  const today = istDay(now);
  if (day === today) return 'today';
  if (day === istDay(now - 86_400_000)) return 'yesterday';
  return monthDay(day);
}

// ───────────────────────────── Saved ─────────────────────────────

export type SavedKind = 'vakyam' | 'episode';
export type SavedItem = { kind: SavedKind; id: string; savedAt: string };
export type SavedFilter = 'all' | SavedKind;
export const SAVED_FILTERS: { value: SavedFilter; label: string }[] = [
  { value: 'all', label: 'All' }, { value: 'vakyam', label: 'Vākyams' }, { value: 'episode', label: 'Episodes' },
];
export type SavedEntry = { kind: SavedKind; id: string; title: string; meta: string; savedAt: string; href: string };

export function useIsSaved(kind: SavedKind, id: string): boolean {
  return useSavedItems().some(item => item.kind === kind && item.id === id);
}
/** Adds or removes a bookmark. Signed in, it is kept on the account, so it survives restarts. */
export function useToggleSaved() {
  const items = useSavedItems(); const set = useSetSavedItem();
  return useCallback((kind: SavedKind, id: string) => set(kind, id, !items.some(item => item.kind === kind && item.id === id)), [items, set]);
}
/** Saved items newest first, with the counts for the filter chips. `all` is the total. */
export function useSaved(filter: SavedFilter = 'all') {
  const items = useSavedItems();
  return useMemo(() => {
    const entries: SavedEntry[] = [];
    for (const item of items) {
      if (item.kind === 'vakyam') {
        const v = fx.vakyams.find(x => x.id === item.id);
        if (v) entries.push({ ...item, title: `“${v.text}”`, meta: `Vākyam · ${THEME_LABELS[v.theme]} · saved ${dayLabel(item.savedAt)}`, href: `/vakyam/${v.id}` });
      } else {
        const e = fx.episodes.find(x => x.id === item.id);
        if (e) entries.push({ ...item, title: e.title, meta: `Mahābhārata, ${e.seasonTitle}, episode ${e.number} · saved ${dayLabel(item.savedAt)}`, href: `/episode/${e.id}` });
      }
    }
    const counts = { all: entries.length, vakyam: entries.filter(e => e.kind === 'vakyam').length, episode: entries.filter(e => e.kind === 'episode').length };
    return { counts, entries: filter === 'all' ? entries : entries.filter(e => e.kind === filter) };
  }, [items, filter]);
}

// ───────────────────────────── Reading text size ─────────────────────────────

export type ReadingSize = 'small' | 'default' | 'large';
export const READING_SIZES: { value: ReadingSize; label: string }[] = [
  { value: 'small', label: 'Small' }, { value: 'default', label: 'Default' }, { value: 'large', label: 'Large' },
];
let readingSize: ReadingSize = 'default';
const sizeListeners = new Set<() => void>();
export function setReadingSize(next: ReadingSize) { readingSize = next; sizeListeners.forEach(l => l()); }
export function useReadingSize(): ReadingSize {
  return useSyncExternalStore(l => { sizeListeners.add(l); return () => { sizeListeners.delete(l); }; }, () => readingSize, () => readingSize);
}

// ───────────────────────────── Vākyams on the Wisdom tab ─────────────────────────────

/** The newest published words after today's, with "Work, yesterday" style meta. Words dated after today are not out yet. */
export function useRecentVakyams(excludeId: string | undefined, count = 2): { vakyam: Vakyam; meta: string }[] {
  const today = istDay(useClock());
  return useMemo(() => fx.vakyams
    .filter(v => v.id !== excludeId && !v.text.startsWith('[') && v.date <= today)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, count)
    .map(vakyam => ({ vakyam, meta: `${THEME_LABELS[vakyam.theme]}, ${dayLabel(vakyam.date)}` })), [excludeId, count, today]);
}
export const totalVakyams = () => fx.themeSummaries.reduce((sum, t) => sum + t.count, 0);

// ───────────────────────────── Search ─────────────────────────────

/** Search topics are the four Vākyam themes (copy S38.02, approved). */
export const SEARCH_TOPICS = ['Self', 'Work', 'Relationships', 'Dharma'] as const;
/** "Looking for help with…" tiles (copy S17.06, approved). Each opens a search for its words. */
export const HELP_TOPICS: { id: HelpTopic; label: string }[] = (Object.keys(HELP_TOPIC_LABELS) as HelpTopic[]).map(id => ({ id, label: HELP_TOPIC_LABELS[id] }));
export const SEARCH_EXAMPLES = ['How do I stay calm before an exam?', 'What does Venerable Mahamuni say about anger?', 'I can’t sleep. What helps?'] as const;

/** The topic a query names, if any (spelling-tolerant). */
export function topicOf(query: string): string | undefined {
  const q = foldForSearch(query);
  return SEARCH_TOPICS.find(t => foldForSearch(t) === q);
}
/** The other themes, shown beside a chosen one. */
export const relatedTopics = (topic: string): string[] => SEARCH_TOPICS.includes(topic as (typeof SEARCH_TOPICS)[number]) ? SEARCH_TOPICS.filter(t => t !== topic) : [];

export type SearchHit =
  | { kind: 'vakyam'; id: string; title: string; body: string; meta: string; href: string }
  | { kind: 'episode'; id: string; title: string; body?: string; meta: string; mark: string; href: string };
export type SearchOutcome =
  | { state: 'start' }
  | { state: 'results'; hits: SearchHit[]; topic?: string }
  | { state: 'none'; nearest: SearchHit | null };

/** Mock retrieval uses the delivered theme and help topic of each Vākyam. Never generated prose; real search replaces this. */
const tagsOf = (v: Vakyam) => v.helpTopic ? HELP_TOPIC_LABELS[v.helpTopic] : '';
const MATCH = 4;

const vakyamHit = (v: Vakyam): SearchHit => ({ kind: 'vakyam', id: v.id, title: `“${v.text}”`, body: v.meaning, meta: `Vākyam · ${THEME_LABELS[v.theme]}`, href: `/vakyam/${v.id}` });
const episodeHit = (e: (typeof fx.episodes)[number]): SearchHit => ({
  kind: 'episode', id: e.id, title: e.title, mark: fx.seasons.find(s => s.id === e.seasonId)?.devanagari ?? '',
  body: e.paragraphs[0] && !e.paragraphs[0].startsWith('[') ? e.paragraphs[0] : undefined,
  meta: `Mahābhārata, ${e.seasonTitle}, episode ${e.number}`, href: `/episode/${e.id}`,
});
export function searchWisdom(query: string): SearchOutcome {
  const q = query.trim();
  if (!q) return { state: 'start' };
  const today = istDay(Date.now());
  const published = fx.vakyams.filter(v => !v.text.startsWith('[') && v.date <= today);
  const scored = [
    ...published.map(v => ({ id: v.id, hit: vakyamHit(v), text: `${v.text} ${v.meaning} ${THEME_LABELS[v.theme]} ${tagsOf(v)}`, nearest: `${v.text} ${v.meaning}` })),
    ...fx.episodes.map(e => ({ id: e.id, hit: episodeHit(e), text: `${e.title} ${e.seasonTitle} ${e.paragraphs.join(' ')} ${e.reflection}`, nearest: `${e.title}` })),
  ].map(entry => ({ ...entry, score: semanticScore(entry.text, q), near: semanticScore(entry.nearest, q) }));
  const hits = scored.filter(s => s.score >= MATCH).sort((a, b) => b.score - a.score || (a.hit.kind === b.hit.kind ? 0 : a.hit.kind === 'vakyam' ? -1 : 1)).map(s => s.hit);
  if (hits.length) return { state: 'results', hits, topic: topicOf(q) };
  const best = [...scored].filter(s => s.hit.kind === 'vakyam').sort((a, b) => Math.max(b.score, b.near) - Math.max(a.score, a.near))[0];
  return { state: 'none', nearest: best?.hit ?? null };
}
export function useWisdomSearchV17(query: string): SearchOutcome { return useMemo(() => searchWisdom(query), [query]); }
/**
 * R2-WIS-01: a "Looking for help with" topic lists only the Guru Vākyams the content team tagged with that topic.
 * No Mahābhārata episodes and no "nearest" substitute: no match is an empty result.
 */
export function vakyamsForHelpTopic(topic: HelpTopic): SearchOutcome {
  const today = istDay(Date.now());
  const hits = fx.vakyams.filter(v => v.helpTopic === topic && !v.text.startsWith('[') && v.date <= today).sort((a, b) => b.date.localeCompare(a.date)).map(vakyamHit);
  return hits.length ? { state: 'results', hits } : { state: 'none', nearest: null };
}
export function useHelpTopicVakyams(topic: HelpTopic | undefined): SearchOutcome | null { return useMemo(() => (topic ? vakyamsForHelpTopic(topic) : null), [topic]); }

// ───────────────────────────── Gunometer ─────────────────────────────

export type GunaSummary = { strand: Guna; /** ISO date the result was taken. */ date: string; takenAt: number };
/** Today's result, or null before the first run. Guests keep theirs on the device. */
export function useGunaSummary(): GunaSummary | null {
  const result = useGunaFullResult();
  return useMemo(() => result ? { strand: result.dominant, date: istDay(result.takenAt), takenAt: result.takenAt } : null, [result]);
}
/** The full scored result (percentages for the rope and share image). */
export function useGunaFullResult(): GunaResult | null | undefined {
  // This phone's result, or the one kept on the account, whichever is newer; so it is there again after a restart.
  // `undefined` while the account's result is still loading and this phone has none.
  const local = useMockState(s => s.gunaResult); const account = useGunaResult();
  if (account === undefined) return local ?? undefined;
  return !account ? local : !local ? account : local.takenAt >= account.takenAt ? local : account;
}
/** Answers given so far in an unfinished run: question id → 1–5. */
export function useGunaProgress(): Record<string, number> { return useMockState(s => s.gunaProgress); }
export function saveGunaAnswer(questionId: string, value: number) { setState(s => ({ gunaProgress: { ...s.gunaProgress, [questionId]: value } })); }
/** Scores a complete run, replaces any earlier result and clears the saved progress. */
export async function completeGunometer(answers: Record<string, number>, startedAt?: number): Promise<GunaResult> {
  const takenAt = Date.now();
  const result = gunaResultFromAnswers(answers, takenAt, startedAt === undefined ? undefined : Math.max(0, (takenAt - startedAt) / 1000));
  setState(() => ({ gunaResult: result, gunaPrompt: 'done', gunaProgress: {} }));
  await persistMockV14();
  return result;
}
/** Start the quiz again from question 1. The old result stays until a new one is saved (only one is kept). */
export function retakeGunometer() { setState(() => ({ gunaProgress: {} })); }
/** "Not now, go to Home". */
export function deferGunometer() { if (getState().gunaPrompt !== 'done') setState(() => ({ gunaPrompt: 'later' })); }

// ───────────────────────────── Round 2: Guru Vākya documents ─────────────────────────────

export type { VakyamDocument } from '../content/vakyamDocuments';
/**
 * R2-GV-01: the full original Guru Vākya Mananam document behind a Vākyam, bundled with the app (generated from the
 * delivered PDFs by scripts/content/import_vakya_documents.py). null when a Vākyam has no mapped source: the screen
 * then shows nothing rather than an unrelated document. Same in mock and live builds; the text is public.
 */
export function useVakyamDocument(id: string | undefined): import('../content/vakyamDocuments').VakyamDocument | null {
  return id ? vakyamDocuments[id] ?? null : null;
}
