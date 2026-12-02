import type { Guna } from '@/data';
import { gunaContent } from '../lib/recommendations';

export const gunaTitle = (g: Guna) => g[0].toUpperCase() + g.slice(1);
export const gunaMark: Record<Guna, string> = { sattva: 'सत्त्व', rajas: 'रजस्', tamas: 'तमस्' };
/** Lines on the share image. */
export const gunaShareLine: Record<Guna, string> = {
  sattva: 'Clarity, steadiness and meaningful engagement.',
  rajas: 'Motion, challenge and visible results.',
  tamas: 'Stability, familiarity and reduced stimulation.',
};
/** Result copy: Rajas is the wording drawn in the v17 mock; the others come from the Gunometer source until the content team supplies theirs. */
export function gunaMeaning(g: Guna): { meaning: string; shows: string[] } {
  if (g === 'rajas') return {
    meaning: 'You tend to work best through motion, challenge and visible results. Your energy runs high, and you thrive when there is something to build or win.',
    shows: ['You are energised by juggling several goals', 'You decide fast and correct course on the move', 'You thrive under a challenge'],
  };
  return { meaning: gunaContent[g].interpretation, shows: gunaContent[g].showsUpAs.slice(0, 3) };
}
