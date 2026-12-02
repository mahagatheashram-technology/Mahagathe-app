import { StatusBar } from 'expo-status-bar';
import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import { setAppearance, useAppearanceStore } from './appearanceStore';
import { v17Colors, v17Hall, v17Places, type Appearance, type Place, type ThemeMode, type V17Palette } from './tokens';

type Theme = {
  mode: ThemeMode;
  appearance: Appearance;
  colors: V17Palette;
  place: (place: Place) => { accent: string; soft: string; rgb: string; a: number; a2: number };
  setAppearance: (appearance: Appearance) => void;
};
const ThemeContext = createContext<Theme | null>(null);
export function ThemeProvider({ children }: { children: ReactNode }) {
  const system = useColorScheme();
  const appearance = useAppearanceStore();
  const mode = appearance === 'system' ? system === 'dark' ? 'dark' : 'light' : appearance;
  const theme = useMemo<Theme>(() => ({ mode, appearance, colors: v17Colors[mode], setAppearance,
    place: (place: Place) => { const p = v17Places[place]; return { rgb: p.rgb, a: p.a, a2: p.a2, accent: p.accent[mode], soft: p.soft[mode] }; },
  }), [mode, appearance]);
  return <ThemeContext.Provider value={theme}><StatusBar style={mode === 'dark' ? 'light' : 'dark'} />{children}</ThemeContext.Provider>;
}
export function useTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme requires ThemeProvider.');
  return theme;
}
/** The palette a place paints for its room: ground (and in dark card, hairline, fill) are the place's. `none` is the base palette. */
export function placePalette(mode: ThemeMode, place: Place): V17Palette {
  const base = v17Colors[mode]; const room = v17Places[place].room;
  if (!room) return base;
  if (mode === 'light') return { ...base, ground: room.light.ground };
  return { ...base, ground: room.dark.ground, card: room.dark.card, hairline: room.dark.hairline, fill: room.dark.hairline };
}
/** Each place tints its room; the frame (header, title colour, red buttons) never changes. Everything below reads the place's surfaces. */
export function PlaceSurface({ place, children }: { place: Place; children: ReactNode }) {
  const theme = useTheme();
  const value = useMemo<Theme>(() => place === 'none' ? theme : { ...theme, colors: placePalette(theme.mode, place) }, [theme, place]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
/** Text and surfaces inherit the Player/feature palette without changing appearance. */
export function ThemeSurface({ tone, children }: { tone: 'hall' | 'feature'; children: ReactNode }) {
  const theme = useTheme();
  const value = useMemo(() => ({ ...theme, colors: tone === 'hall' ? { ...theme.colors, ...v17Hall } : {
    ...theme.colors, title: theme.colors.onFeature, text: theme.colors.onFeature,
    meta: theme.colors.onFeatureMeta, faint: theme.colors.onFeatureMeta,
  } }), [theme, tone]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
/** Share images stay light in both modes: render them inside this. */
export function ThemeLight({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const value = useMemo<Theme>(() => ({ ...theme, mode: 'light', colors: v17Colors.light,
    place: (place: Place) => { const p = v17Places[place]; return { rgb: p.rgb, a: p.a, a2: p.a2, accent: p.accent.light, soft: p.soft.light }; } }), [theme]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/** Alias used by the Home share cards. */
export const LightSurface = ThemeLight;
