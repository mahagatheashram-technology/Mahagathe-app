const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const tens = ['', '', 'twenty', 'thirty', 'forty'];
/** 29 → "Twenty-nine". Lamp counts only, 1–40. */
export function countWord(n: number): string {
  const word = n < 20 ? ones[n] : `${tens[Math.floor(n / 10)]}${n % 10 ? `-${ones[n % 10]}` : ''}`;
  return word.charAt(0).toUpperCase() + word.slice(1);
}
/** S25.13 / S27.02: line under the lamp ring and under the Mandala title. */
export const MANDALA_COMMITMENT = 'Set aside time every day for your practice. Let consistency become a natural part of your life.';
/** S27.03. Guru Vākyam Mananam does not count towards the Mandala (D7). */
export const MANDALA_RULES = 'Practise Samatha Meditation for 40 consecutive days. Each completed day lights one lamp. Additional sittings on the same day do not light additional lamps. Should you miss a day, begin the Mandala again. Guru Vākyam Mananam remains a separate practice and does not count towards the Mandala.';
/** S27.07 / S32.05. */
export const MANDALA_COMPLETE = 'You have completed your 40-day Samatha Mandala. Continue your practice with sincerity and awareness. You are now eligible to receive further guidance in Dhyanbhaari.';
/** S27.06: after a missed day the count is back to zero (D-23). */
export const MANDALA_RESTART = 'Bandhu, begin again with awareness and renewed commitment.';
/** S25.15 / S25.16 / S25.17. */
export const DHYANBHAARI_LOCKED = 'Prepare yourself through consistent Samatha Meditation. Complete your 40-day Mandala to become eligible to learn Dhyanbhaari.';
export const DHYANBHAARI_ELIGIBLE = 'Continue your journey of understanding under the guidance of Mahagathe. Connect with us to learn Dhyanbhaari in person.';
export const DHYANBHAARI_CTA = 'Seek Further Guidance';
/** S25.10 / S27.04. */
export const BEGIN_PRACTICE = 'Begin Practice';
/** S62.01. */
export const REMINDER_TITLE = 'Set a time for your daily practice.';
