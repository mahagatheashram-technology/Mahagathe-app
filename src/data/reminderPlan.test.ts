import assert from 'node:assert/strict';
import { test } from 'node:test';

import { planReminders } from './reminderPlan';

const on = (time: string) => ({ time, on: true }); const off = { time: '07:00', on: false };
const base = { allowed: true, reading: on('19:00'), word: off, resume: null, member: false };

test('a new reader gets one reading reminder at 7 PM for Episode 1', () => {
  const plan = planReminders(base);
  assert.deepEqual(plan.cancel, ['word']);
  assert.equal(plan.schedule.length, 1);
  assert.deepEqual([plan.schedule[0].hour, plan.schedule[0].minute, plan.schedule[0].href], [19, 0, '/episode/adi-e1']);
});
test('the message follows the reader, and an Explorer past episode 3 is invited to sign in', () => {
  const resume = { id: 'adi-e4', seasonId: 'adi', number: 4 };
  assert.match(planReminders({ ...base, resume }).schedule[0].body, /Sign in/);
  assert.match(planReminders({ ...base, resume, member: true }).schedule[0].body, /next episode awaits/);
});
test('without permission, or when turned off, everything is cancelled', () => {
  assert.deepEqual(planReminders({ ...base, word: on('07:30'), allowed: false }), { schedule: [], cancel: ['reading', 'word'] });
  assert.deepEqual(planReminders({ ...base, reading: off }), { schedule: [], cancel: ['reading', 'word'] });
});
test('while the reading place loads, the existing reading reminder is left alone', () => {
  assert.deepEqual(planReminders({ ...base, resume: undefined }), { schedule: [], cancel: ['word'] });
});
test('both reminders keep their own time', () => {
  const plan = planReminders({ ...base, reading: on('21:05'), word: on('06:45') });
  assert.deepEqual(plan.schedule.map(r => [r.id, r.hour, r.minute]), [['reading', 21, 5], ['word', 6, 45]]);
});
test('an unreadable time is never scheduled', () => assert.deepEqual(planReminders({ ...base, reading: on('25:99') }).schedule, []));
