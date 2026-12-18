/**
 * MHB-04 / MHB-05 / MHB-11: Mahābhārata reading progress kept on the phone, so it survives closing the app.
 * Explorers (no account) read from here; with a live backend the account copy takes over after sign-in and
 * this copy is sent up once. Mock mode keeps everyone's progress here.
 */
import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export type DeviceReading = { ready: boolean; lastEpisodeId: string | null; positions: Record<string, number> };
const KEY = 'mg-reading-v1';
/** Keeps the stored value small (SecureStore values should stay under 2 KB). */
const MAX_ENTRIES = 40;
let value: DeviceReading = { ready: false, lastEpisodeId: null, positions: {} };
let order: string[] = [];
let hydration: Promise<void> | undefined;
let writes = Promise.resolve();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(l => l());
const valid = (id: unknown): id is string => typeof id === 'string' && /^[a-z0-9-]{1,40}$/.test(id);

async function read() { return Platform.OS === 'web' ? (typeof localStorage === 'undefined' ? null : localStorage.getItem(KEY)) : SecureStore.getItemAsync(KEY); }
async function write(text: string | null) {
  if (Platform.OS === 'web') { if (typeof localStorage === 'undefined') return; if (text === null) localStorage.removeItem(KEY); else localStorage.setItem(KEY, text); }
  else if (text === null) await SecureStore.deleteItemAsync(KEY); else await SecureStore.setItemAsync(KEY, text);
}
export function hydrateReadingDevice() {
  return hydration ??= (async () => {
    try {
      const raw = JSON.parse(await read() ?? '{}') as { last?: unknown; entries?: unknown };
      const entries = Array.isArray(raw.entries) ? raw.entries.filter((e): e is [string, number] => Array.isArray(e) && valid(e[0]) && typeof e[1] === 'number' && e[1] >= 0 && e[1] <= 1) : [];
      // Anything saved during this session before the read finished wins.
      const positions = { ...Object.fromEntries(entries), ...value.positions };
      order = [...new Set([...order, ...entries.map(e => e[0])])];
      value = { ready: true, lastEpisodeId: value.lastEpisodeId ?? (valid(raw.last) ? raw.last : null), positions };
    } catch { value = { ...value, ready: true }; }
    emit();
  })();
}
function persist() {
  const text = JSON.stringify({ last: value.lastEpisodeId, entries: order.slice(0, MAX_ENTRIES).map(id => [id, value.positions[id] ?? 0]) });
  writes = writes.then(() => write(text)).catch(() => { /* This session keeps the progress in memory. */ });
  return writes;
}
/** Opening an episode makes it the one to resume; progress only ever moves forward. */
export function saveDeviceReading(episodeId: string, progress: number) {
  if (!valid(episodeId) || !Number.isFinite(progress)) return Promise.resolve();
  const next = Math.min(1, Math.max(value.positions[episodeId] ?? 0, progress));
  order = [episodeId, ...order.filter(id => id !== episodeId)].slice(0, MAX_ENTRIES);
  const positions = Object.fromEntries(order.map(id => [id, id === episodeId ? next : value.positions[id] ?? 0]));
  value = { ...value, lastEpisodeId: episodeId, positions };
  emit();
  return persist();
}
/** After the account has the progress (live backend), the phone copy is no longer needed. */
export function clearDeviceReading() {
  value = { ready: true, lastEpisodeId: null, positions: {} }; order = []; emit();
  writes = writes.then(() => write(null)).catch(() => undefined);
  return writes;
}
/** Most recent first: the order the account copy should receive them in reverse. */
export const deviceReadingOrder = () => [...order];
export function useDeviceReading(): DeviceReading {
  void hydrateReadingDevice();
  return useSyncExternalStore(l => { listeners.add(l); return () => { listeners.delete(l); }; }, () => value, () => value);
}
