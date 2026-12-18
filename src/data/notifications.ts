/* eslint-disable @typescript-eslint/no-require-imports -- importing the package throws in Expo Go on Android */
/**
 * Notification permission for this phone (NOT-05). Reminders are scheduled on the phone itself; nothing is sent
 * from a server, so no push keys are needed. On the web and in Expo Go on Android they are unavailable.
 */
import { useEffect, useSyncExternalStore } from 'react';
import { AppState, Platform } from 'react-native';
import { isRunningInExpoGo } from 'expo';

export const Notifications = Platform.OS === 'web' || (Platform.OS === 'android' && isRunningInExpoGo())
  ? null : require('expo-notifications') as typeof import('expo-notifications');

/** `blocked`: the phone will not show the question again, so only its settings can turn notifications on. */
export type NotificationPermission = 'granted' | 'askable' | 'blocked' | 'unavailable';
export const REMINDER_CHANNEL = 'reminders';

let permission: NotificationPermission | undefined = Notifications ? undefined : 'unavailable';
/** Android 12 and later delivers a reminder minutes late unless the app may set exact alarms ("Alarms & reminders"). */
let exact: boolean | undefined = Notifications ? undefined : true;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(l => l());
const set = (next: NotificationPermission) => { if (next !== permission) { permission = next; emit(); } return next; };
const setExact = (next: boolean) => { if (next !== exact) { exact = next; emit(); } return next; };
type Status = { granted: boolean; canAskAgain: boolean };
const read = ({ granted, canAskAgain }: Status): NotificationPermission => granted ? 'granted' : canAskAgain ? 'askable' : 'blocked';

/** Android needs the channel before it shows its question (13 and later) and before anything is scheduled on it. */
export async function ensureReminderChannel() {
  if (!Notifications || Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(REMINDER_CHANNEL, { name: 'Daily reminders', importance: Notifications.AndroidImportance.HIGH });
}
async function refreshPermission() {
  if (!Notifications) return;
  try { set(read(await Notifications.getPermissionsAsync())); } catch { /* Checked again when the app is next opened. */ }
  try { setExact((await Notifications.getExactAlarmPermissionsAsync()).granted); } catch { setExact(true); }
}
/** Shows the phone's own question when it still can. */
export async function askNotificationPermission(): Promise<NotificationPermission> {
  if (!Notifications) return 'unavailable';
  try { await ensureReminderChannel(); return set(read(await Notifications.requestPermissionsAsync())); } catch { return permission ?? 'askable'; }
}
/** Opens Android's "Alarms & reminders" screen and resolves on return. Without it a reminder still comes, a few minutes late. */
export async function askExactAlarms(): Promise<boolean> {
  if (!Notifications) return true;
  try { return setExact((await Notifications.requestExactAlarmPermissionsAsync()).granted); } catch { return exact ?? false; }
}
export async function exactAlarmsAllowed(): Promise<boolean> {
  if (!Notifications) return true;
  try { return setExact((await Notifications.getExactAlarmPermissionsAsync()).granted); } catch { return true; }
}
/** Whether reminders can arrive on the minute. Undefined until first read. */
export function useExactAlarms() {
  return useSyncExternalStore(l => { listeners.add(l); return () => { listeners.delete(l); }; }, () => exact, () => exact);
}
/** Undefined until first read. Read again on every return to the app, as it can change in the phone's settings. */
export function useNotificationPermission() {
  useEffect(() => {
    void refreshPermission();
    const sub = AppState.addEventListener('change', state => { if (state === 'active') void refreshPermission(); });
    return () => sub.remove();
  }, []);
  return useSyncExternalStore(l => { listeners.add(l); return () => { listeners.delete(l); }; }, () => permission, () => permission);
}
