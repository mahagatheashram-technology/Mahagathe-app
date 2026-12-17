/** The reminder choices, kept on this phone so they survive closing the app. */
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

import { READING_REMINDER_DEFAULT } from './readingReminder';

export type Reminder = { /** "HH:mm" 24-hour; null until a time is chosen. */ time: string | null; on: boolean };
export type ReminderState = { daily: Reminder; word: Reminder; gatherings: { on: boolean }; /** NOT-01 / D05 */ reading: Reminder };
type Stored = ReminderState & { ready: boolean; /** The phone's permission question was already shown once on Home. */ asked: boolean };
const KEY = 'mg-reminders-v1';
const initial = (): ReminderState => ({ daily: { time: null, on: false }, word: { time: '07:00', on: false }, gatherings: { on: true }, reading: { time: READING_REMINDER_DEFAULT, on: true } });
let state: Stored = { ...initial(), ready: false, asked: false };
let hydration: Promise<void> | undefined;
let writes = Promise.resolve();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(l => l());

const read = async () => Platform.OS === 'web' ? (typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY)) : SecureStore.getItemAsync(KEY);
async function write(text: string) {
  if (Platform.OS === 'web') { if (typeof localStorage !== 'undefined') localStorage.setItem(KEY, text); }
  else await SecureStore.setItemAsync(KEY, text);
}
const reminder = (raw: unknown, fallback: Reminder): Reminder => {
  const value = raw as Partial<Reminder> | undefined;
  return value && typeof value.on === 'boolean' && (value.time === null || /^([01]\d|2[0-3]):[0-5]\d$/.test(value.time ?? '')) ? { time: value.time ?? null, on: value.on } : fallback;
};
function hydrate() {
  return hydration ??= (async () => {
    try {
      const raw = JSON.parse(await read() ?? '{}') as Partial<Stored>;
      state = { ready: true, asked: raw.asked === true, gatherings: { on: raw.gatherings?.on !== false }, daily: reminder(raw.daily, state.daily), word: reminder(raw.word, state.word), reading: reminder(raw.reading, state.reading) };
    } catch { state = { ...state, ready: true }; }
    emit();
  })();
}
export async function patchReminders(patch: Partial<ReminderState & { asked: boolean }>) {
  await hydrate();
  state = { ...state, ...patch };
  emit();
  const { ready: _ready, ...saved } = state;
  writes = writes.then(() => write(JSON.stringify(saved))).catch(() => { /* This session keeps the choice in memory. */ });
  return writes;
}
export const patchReminder = async (key: 'daily' | 'word' | 'reading', patch: Partial<Reminder>) => { await hydrate(); return patchReminders({ [key]: { ...state[key], ...patch } }); };
/** Signing out or deleting the account forgets this phone's choices. */
export const resetReminders = () => patchReminders(initial());
export function useReminderState(): Stored {
  void hydrate();
  return useSyncExternalStore(l => { listeners.add(l); return () => { listeners.delete(l); }; }, () => state, () => state);
}
