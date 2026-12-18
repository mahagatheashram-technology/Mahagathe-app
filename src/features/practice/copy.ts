import { MEDITATION_REGISTRATION_ONLY, type MeditationPractice, type MeditationStatus } from '@/data';

const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const tens = ['', '', 'twenty', 'thirty', 'forty'];
/** 29 → "Twenty-nine". Lamp counts only, 1–40. */
export function countWord(n: number): string {
  const word = n < 20 ? ones[n] : `${tens[Math.floor(n / 10)]}${n % 10 ? `-${ones[n % 10]}` : ''}`;
  return word.charAt(0).toUpperCase() + word.slice(1);
}
/** PRA-09 (replaces S25.13 / S27.02 "Set aside time…"): line under the lamp ring and under the Mandala title. */
export const MANDALA_COMMITMENT = 'Every day, dedicate some time to yourself.';
/** S27.03, with the Release 1 sitting length (D02) and without Mananam (D01, PRA-11). */
export const MANDALA_RULES = 'Practise Samatha Meditation for 40 consecutive days. Each day you complete a 15-minute sitting lights one lamp. Additional sittings on the same day do not light additional lamps. Should you miss a day, begin the Mandala again.';
/** D02: a sitting lights a lamp after 15 minutes: about seven minutes of guided audio, then silent practice. */
export const SITTING_MINUTES = 15;
export const SITTING_SECONDS = SITTING_MINUTES * 60;
/** PRA-10: two to three lines on what Samatha Meditation is (brief §07). */
export const SAMATHA_INTRO = 'Samatha Meditation is a practice of being present to yourself and existence. Through consistent practice, cultivate awareness and steadiness in thought and action.';
/** PRA-08. */
export const CURRENT_PHASE = 'Current phase: Samatha Meditation';
/** ACC-03 (brief §06). */
export const SIGN_IN_TO_PRACTISE = MEDITATION_REGISTRATION_ONLY ? 'Sign in to register for Samatha Meditation.' : 'Sign in to begin your Samatha practice.';
export const SIGN_IN_TO_BEGIN = MEDITATION_REGISTRATION_ONLY ? 'Sign In to Register' : 'Sign In to Begin';
/** PRA-04: ending before 15 minutes leaves today's lamp unlit. */
export const EARLY_END = 'Your lamp lights after 15 minutes of practice. End now without lighting today’s lamp?';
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

// ───────────────────────────── Round 2: meditation access (R2-MED, suggested screen copy) ─────────────────────────────
export const PRACTICE_NAME: Record<MeditationPractice, string> = { samatha: 'Samatha Meditation', dhyanbhaari: 'Dhyanbhaari' };
export const REGISTER_FOR: Record<MeditationPractice, string> = { samatha: 'Register for Samatha Meditation', dhyanbhaari: 'Register for Dhyanbhaari' };
/** R2-MED-01: what happens after registering. No fee or schedule is stated in the app. */
export const REGISTER_INTRO: Record<MeditationPractice, string> = {
  // Alpha: nothing opens in the app after the session, so the line does not promise it.
  samatha: `Samatha Meditation begins with an introductory session. Register here, and the Mahagathe team will contact you about the session.${MEDITATION_REGISTRATION_ONLY ? '' : ' After you attend, your practice opens in the app.'}`,
  dhyanbhaari: 'Dhyanbhaari is taught in person. Register here, and the Mahagathe team will call you about the session. After you attend, your practice opens in the app.',
};
/** Final handover §3, exact. */
export const REGISTERED_THANKS = 'Thank you, Bandhu. The Mahagathe team will contact you.';
/** R2-MED access states → the line shown in place of Begin Practice. */
export const ACCESS_LINE: Record<Exclude<MeditationStatus, 'none' | 'approved'>, string> = {
  registered: REGISTERED_THANKS,
  attendancePending: 'Attend the introductory session to receive access to your practice.',
  awaitingApproval: 'Your practice access is awaiting confirmation from Mahagathe.',
};
export const ACCESS_TITLE: Record<Exclude<MeditationStatus, 'none' | 'approved'>, string> = {
  registered: 'Registration received', attendancePending: 'Introductory session', awaitingApproval: 'Awaiting confirmation',
};
