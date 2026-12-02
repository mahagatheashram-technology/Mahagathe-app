import { LinearGradient } from 'expo-linear-gradient';
import { useId, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, Ellipse, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useTheme, ThemeSurface } from '@/theme/ThemeProvider';
import { v17Hall, v17Radii as R, v17Size as Z, v17Space as S, type Place } from '@/theme/tokens';

/** CSS ellipse radii are 560×430. Object bounding-box units keep the same ellipse on native and web. */
export function PlaceHalo({ place = 'none' }: { place?: Place }) {
  const theme = useTheme();
  const p = theme.place(place);
  const id = `halo${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const h = Z.halo;
  // Dark rooms are tinted by their surfaces (PlaceSurface), not by a halo.
  if (place === 'none' || theme.mode === 'dark') return null;
  const { a, a2 } = p;
  return <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={styles.halo}>
    <Svg width="100%" height="100%">
      <Defs><RadialGradient id={id} cx="50%" cy="50%" r="50%" gradientUnits="objectBoundingBox">
        <Stop offset={0} stopColor={`rgb(${p.rgb})`} stopOpacity={a} />
        <Stop offset={h.middle} stopColor={`rgb(${p.rgb})`} stopOpacity={a2} />
        <Stop offset={h.end} stopColor={`rgb(${p.rgb})`} stopOpacity={0} />
      </RadialGradient></Defs>
      <Ellipse cx="50%" cy={h.top} rx={h.rx} ry={h.ry} fill={`url(#${id})`} />
    </Svg>
  </View>;
}
export function HallBackground() {
  const id = `hall${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
    <Svg width="100%" height="100%"><Defs><RadialGradient id={id} cx="50%" cy={`${Z.hall.cy * 100}%`} r={Z.hall.rx} gradientUnits="userSpaceOnUse">
      <Stop offset={0} stopColor={v17Hall.gradient[0]} /><Stop offset={Z.hall.middle} stopColor={v17Hall.gradient[1]} /><Stop offset={1} stopColor={v17Hall.gradient[2]} />
    </RadialGradient></Defs><Rect width="100%" height="100%" fill={`url(#${id})`} /></Svg>
  </View>;
}
/**
 * The lead block of a browsing screen. The main action on the feature card looks the same in both modes;
 * only the card shade changes (red in light, maroon in dark).
 */
export function FeatureBlock({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return <LinearGradient colors={[colors.featureTop, colors.featureBottom]} start={Z.feature.start} end={Z.feature.end} style={[styles.feature, style]}>
    <ThemeSurface tone="feature">{children}</ThemeSurface>
  </LinearGradient>;
}
const styles = StyleSheet.create({
  halo: { position: 'absolute', top: 0, left: 0, right: 0, height: Z.halo.ry + Z.halo.top, overflow: 'hidden' },
  feature: { borderRadius: R.card, padding: S.gutter, gap: S.cardGap, overflow: 'hidden' },
});
