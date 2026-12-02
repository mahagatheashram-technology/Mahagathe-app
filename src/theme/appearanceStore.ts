import * as SecureStore from 'expo-secure-store';
import { useEffect, useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

import type { Appearance } from './tokens';

const key = 'mg-v17-appearance';
let value: Appearance = 'system';
let revision = 0;
let restored: Promise<void> | undefined;
let writes = Promise.resolve();
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(listener => listener());
const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
const getSnapshot = () => value;
const getServerSnapshot = (): Appearance => 'system';

function restore() {
  if (!restored) {
    const initialRevision = revision;
    restored = (async () => {
      try {
        const saved = Platform.OS === 'web' ? localStorage.getItem(key) : await SecureStore.getItemAsync(key);
        if (revision === initialRevision && (saved === 'system' || saved === 'light' || saved === 'dark')) { value = saved; emit(); }
      } catch { /* In-memory appearance works when device storage is unavailable. */ }
    })();
  }
  return restored;
}
export function setAppearance(appearance: Appearance) {
  revision += 1;
  value = appearance;
  emit();
  writes = writes.then(async () => {
    try {
      if (Platform.OS === 'web') localStorage.setItem(key, appearance);
      else await SecureStore.setItemAsync(key, appearance);
    } catch { /* Keep the current-session preference. */ }
  });
}
/** Device preference shared by mock and live providers; no backend contract needed. */
export function useAppearanceStore() {
  const appearance = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  useEffect(() => { void restore(); }, []);
  return appearance;
}
