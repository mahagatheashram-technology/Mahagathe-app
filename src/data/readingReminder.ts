/**
 * NOT-01 – NOT-05: the daily Mahābhārata reading reminder (D05: one a day, the person's chosen time, 7 PM by default).
 * Pure, so the wording and the deep link can be checked without a phone.
 */
import { openToExplorers } from './paragraphs';

export const READING_REMINDER_DEFAULT = '19:00';
export type ReadingReminderMessage = { title: string; body: string; /** Deep link (NOT-04). */ href: string };

/** `resume`: the episode the reader would continue with (Home's card), or null before the first one. */
export function readingReminderMessage(resume: { id: string; seasonId: string; number: number } | null, member: boolean): ReadingReminderMessage {
  if (!resume) return { title: 'Samatha Bandhu', body: 'Begin your understanding of the Mahābhārata with Episode 1.', href: '/episode/adi-e1' };
  // An Explorer past the third episode is taken to that episode's sign-in invitation, never to locked text.
  const permitted = member || openToExplorers(resume);
  return {
    title: 'Samatha Bandhu',
    body: permitted ? 'Bandhu, dedicate some time to understanding the Mahābhārata. Your next episode awaits.'
      : 'Bandhu, you have explored the first three episodes. Sign in to continue the Mahābhārata.',
    href: `/episode/${resume.id}`,
  };
}
