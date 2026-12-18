/**
 * What should be scheduled on this phone, worked out without a phone so it can be tested.
 * `schedule` replaces the entry with the same id, so there is never a duplicate or a stale message.
 */
import { readingReminderMessage } from './readingReminder';

export const REMINDER_IDS = ['reading', 'word'] as const;
export type ReminderId = (typeof REMINDER_IDS)[number];
export type PlannedReminder = { id: ReminderId; hour: number; minute: number; title: string; body: string; href: string };
export type ReminderPlan = { schedule: PlannedReminder[]; cancel: ReminderId[] };
type Setting = { time: string | null; on: boolean };
type Resume = Parameters<typeof readingReminderMessage>[0];

const clock = (time: string | null) => {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time ?? '');
  return match ? { hour: Number(match[1]), minute: Number(match[2]) } : null;
};

/** `resume` undefined means the reading place is still loading: whatever is already scheduled is left alone. */
export function planReminders({ allowed, reading, word, resume, member }: { allowed: boolean; reading: Setting; word: Setting; resume: Resume | undefined; member: boolean }): ReminderPlan {
  const plan: ReminderPlan = { schedule: [], cancel: [] };
  const readingAt = allowed && reading.on ? clock(reading.time) : null;
  if (!readingAt) plan.cancel.push('reading');
  else if (resume !== undefined) plan.schedule.push({ id: 'reading', ...readingAt, ...readingReminderMessage(resume, member) });
  const wordAt = allowed && word.on ? clock(word.time) : null;
  // The word changes every day and the reminder repeats, so it never quotes one. Home shows today's word (D04).
  if (wordAt) plan.schedule.push({ id: 'word', ...wordAt, title: 'Venerable Mahamuni’s word', body: 'Bandhu, today’s word is here for you.', href: '/' });
  else plan.cancel.push('word');
  return plan;
}
