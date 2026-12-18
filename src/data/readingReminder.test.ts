import assert from 'node:assert/strict';
import test from 'node:test';

import { READING_REMINDER_DEFAULT, readingReminderMessage } from './readingReminder';

test('reading reminder: start, continue, and the Explorer limit', () => {
  assert.equal(READING_REMINDER_DEFAULT, '19:00');
  const start = readingReminderMessage(null, false);
  assert.match(start.body, /Episode 1/);
  assert.equal(start.href, '/episode/adi-e1');
  const next = readingReminderMessage({ id: 'adi-e3', seasonId: 'adi', number: 3 }, false);
  assert.match(next.body, /next episode awaits/);
  assert.equal(next.href, '/episode/adi-e3');
  assert.match(readingReminderMessage({ id: 'adi-e4', seasonId: 'adi', number: 4 }, false).body, /Sign in/);
  assert.match(readingReminderMessage({ id: 'adi-e4', seasonId: 'adi', number: 4 }, true).body, /next episode awaits/);
});
