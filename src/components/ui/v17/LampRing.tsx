import { Fragment } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { T } from './Text';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Hall, v17Size as Z, type Place } from '@/theme/tokens';

export type LampRingProps = { lit: number; size?: number; place?: Place; count?: boolean; caption?: string; fresh?: number; onFeature?: boolean;
  /** On the indigo hall (Player, after practice): lit lamps use the hall lamp, unlit outlines the hall meta colour. */ hall?: boolean };
export function LampRing({ lit, size = Z.lampRing, place = 'practice', count = true, caption = 'of 40 lamps lit', fresh, onFeature = false, hall = false }: LampRingProps) {
  const theme = useTheme(); const l = Z.lamp;
  const done = Math.max(0, Math.min(l.total, Math.floor(lit)));
  const c = size / 2; const r = c - Math.max(l.inset, size * l.insetRatio); const dot = Math.max(l.minDot, size / l.divisor);
  const dark = theme.mode === 'dark';
  // Lit = lampRed everywhere (with a soft glow in dark); white only on the red light-mode feature card. Unlit = the place accent at .45.
  const ink = onFeature && !dark ? theme.colors.white : hall ? v17Hall.lamp : theme.colors.lampRed;
  const glow = dark && !hall && ink === theme.colors.lampRed;
  const outline = onFeature ? dark ? theme.place('home').accent : theme.colors.white : hall ? v17Hall.meta : theme.place(place).accent;
  const fontSize = Math.max(Z.icon, size * l.countRatio);
  return <View accessible accessibilityRole="image" accessibilityLabel={`${done} of ${l.total} lamps lit`} style={{ width: size, height: size, flexShrink: 0 }}>
    <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {Array.from({ length: l.total }, (_, i) => {
        const angle = -Math.PI / 2 + 2 * Math.PI * i / l.total;
        const x = c + r * Math.cos(angle); const y = c + r * Math.sin(angle);
        return i === fresh ? <ViewlessGlow key={i} x={x} y={y} dot={dot} color={ink} />
          : i < done ? <Fragment key={i}>{glow ? <Circle cx={x} cy={y} r={dot * l.litGlowScale} fill={ink} opacity={l.litGlowOpacity} /> : null}<Circle cx={x} cy={y} r={dot} fill={ink} /></Fragment>
          : <Circle key={i} cx={x} cy={y} r={dot * l.offScale} fill="none" stroke={outline} strokeOpacity={l.offOpacity} strokeWidth={Z.border} />;
      })}
    </Svg>
    {count ? <View pointerEvents="none" style={styles.centre}>
      <T color={onFeature ? theme.colors.white : theme.colors.title} style={{ fontFamily: fonts.serifSemibold, fontSize, lineHeight: fontSize }}>{done}</T>
      {caption ? <T variant={size > Z.row * 2 ? 'meta' : 'caption'} color={onFeature ? theme.colors.onFeatureMeta : theme.colors.meta}>{caption}</T> : null}
    </View> : null}
  </View>;
}
function ViewlessGlow({ x, y, dot, color }: { x: number; y: number; dot: number; color: string }) {
  return <><Circle cx={x} cy={y} r={dot * Z.lamp.glowScale} fill={color} opacity={Z.lamp.glowOpacity} /><Circle cx={x} cy={y} r={dot * Z.lamp.freshScale} fill={color} /></>;
}
const styles = StyleSheet.create({ centre: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center' } });
