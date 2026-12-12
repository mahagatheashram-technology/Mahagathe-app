import type { Guna } from '@/data';

export const gunaTitle = (g: Guna) => g[0].toUpperCase() + g.slice(1);
export const gunaMark: Record<Guna, string> = { sattva: 'सत्त्व', rajas: 'रजस्', tamas: 'तमस्' };
/** Lines on the share image. */
export const gunaShareLine: Record<Guna, string> = {
  sattva: 'Clarity, steadiness and meaningful engagement.',
  rajas: 'Motion, challenge and visible results.',
  tamas: 'Stability, familiarity and reduced stimulation.',
};
/** Result copy (S10.01-07, delivered and approved): one meaning, three characteristics per guna, and the reassurance line. */
const meanings: Record<Guna, string> = {
  sattva: 'Sattva finds expression through clarity, harmony and an inclination towards understanding.',
  rajas: 'Rajas finds expression through activity, desire and the pursuit of outcomes.',
  tamas: 'Tamas finds expression through inertia, resistance to change and reduced awareness.',
};
const characteristics: Record<Guna, string[]> = {
  sattva: ['Clarity in thought', 'Consideration for others', 'Steadiness in action.'],
  rajas: ['Inclination towards activity', 'Desire for visible outcomes', 'Restlessness when expectations remain unmet.'],
  tamas: ['Preference for familiar circumstances', 'Resistance to additional effort', 'Reduced attentiveness in action.'],
};
export const gunaReassurance = 'Your Guṇa profile represents your present tendencies. Observe how they find expression in your everyday life.';
export const gunaOfferTitle = 'Understand Your Nature';
export const gunaOfferIntro = 'Sattva, Rajas and Tamas find expression in your thoughts, emotions and actions. Observe their influence through the Gunometer.';
export function gunaMeaning(g: Guna): { meaning: string; shows: string[] } {
  return { meaning: meanings[g], shows: characteristics[g] };
}

/** D8-G (confirmed): sign-in is required before the questionnaire. S08.03 and S08.04 are approved; S08.05 is new copy for review. */
export const gunaSignInLine = 'Sign in to understand your present Guṇa tendencies.';
export const gunaSignInCta = 'Sign In to Begin';
export const gunaNotNow = 'Not now';
