import { EXPLORER_EPISODE_LIMIT } from '../../convex/lib/logic';

/**
 * MHB-01 / MHB-02: the delivered episodes are one block of text each. This only regroups whole sentences into
 * short paragraphs; it never changes a word, so `paragraphs.join(' ')` is always the delivered text.
 */
const SENTENCE_END = /(?<=[.!?][”’"']?)\s+(?=[A-Z“‘"'])/;

/** Sentences per paragraph: two or three, so an 80-word episode reads as three short paragraphs. */
export function splitIntoParagraphs(story: string, target = 3): string[] {
  const text = story.trim();
  if (!text) return [];
  const sentences = text.split(SENTENCE_END);
  if (sentences.length <= 2) return [text];
  const count = Math.min(target, Math.ceil(sentences.length / 2));
  const size = Math.ceil(sentences.length / count);
  const paragraphs: string[] = [];
  for (let i = 0; i < sentences.length; i += size) paragraphs.push(sentences.slice(i, i + size).join(' '));
  return paragraphs;
}

/** MHB-09 / MHB-10: Explorers (no account) may read the first three episodes of the Mahābhārata (the backend enforces the same rule). */
export { EXPLORER_EPISODE_LIMIT };
/** The opening parva. Episodes are numbered within their parva, so the first three are `adi` 1–3. */
export const FIRST_SEASON_ID = 'adi';
export function openToExplorers(episode: { seasonId: string; number: number }): boolean {
  return episode.seasonId === FIRST_SEASON_ID && episode.number <= EXPLORER_EPISODE_LIMIT;
}
