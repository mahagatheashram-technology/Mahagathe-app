import { Fragment, useId } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Circle, Defs, G, Path, RadialGradient, Stop } from 'react-native-svg';

import { Icon, type IconName } from '../Icon';
import { Tick } from './controls';
import { Slot } from './layout';
import { T, type TVariant } from './Text';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Hall, v17Radii as R, v17Size as Z, v17Space as S } from '@/theme/tokens';

type Styled = { style?: StyleProp<ViewStyle> };
export type SlotPart = string | { slot: string };

/** Text with dashed Slot placeholders inline. Words wrap as one paragraph, so a Slot never breaks a sentence. */
export function SlotText({ parts, variant = 'body', color, tone, align = 'left', style }: Styled & { parts: SlotPart[]; variant?: TVariant; color?: string; tone?: 'meta'; align?: 'left' | 'center' }) {
  const label = parts.map(part => typeof part === 'string' ? part : part.slot).join(' ');
  return <View accessible accessibilityLabel={label} style={[styles.inline, { justifyContent: align === 'center' ? 'center' : 'flex-start' }, style]}>
    {parts.map((part, i) => typeof part === 'string'
      ? <Fragment key={i}>{part.split(' ').filter(Boolean).map((word, j) => <T key={`${i}-${j}`} variant={variant} color={color} tone={tone}>{word}</T>)}</Fragment>
      : <Slot key={i} label={part.slot} />)}
  </View>;
}

/** The Player's lamp: a soft radial glow behind a filled lamp. Opacity is the pre-play / paused state. */
export function PlayerLamp({ opacity = 1 }: { opacity?: number }) {
  const id = `glow${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const { glow, lamp } = Z.player;
  const offset = (glow - lamp) / 2;
  return <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: glow, height: glow, opacity }}>
    <Svg width={glow} height={glow} viewBox={`0 0 ${glow} ${glow}`}>
      <Defs><RadialGradient id={id} cx="50%" cy="50%" r="50%">
        <Stop offset={0} stopColor={v17Hall.lamp} stopOpacity={Z.player.glowAlpha} /><Stop offset={Z.player.glowEnd} stopColor={v17Hall.lamp} stopOpacity={0} />
      </RadialGradient></Defs>
      <Circle cx={glow / 2} cy={glow / 2} r={glow / 2} fill={`url(#${id})`} />
      <G transform={`translate(${offset} ${offset}) scale(${lamp / 24})`}>
        <Path d="M12 2.5c2.2 2.8 3.6 4.7 3.6 6.9a3.6 3.6 0 0 1-7.2 0c0-2.2 1.4-4.1 3.6-6.9z" fill={v17Hall.lamp} />
        <Path d="M4 14h16c0 3.6-3.6 6.2-8 6.2S4 17.6 4 14z" fill={v17Hall.lamp} opacity={.85} />
      </G>
    </Svg>
  </View>;
}

/** White round button with a red icon, for the indigo Player. */
export function RoundButton({ icon, label, size = Z.player.button, onPress, disabled, style }: Styled & { icon: IconName; label: string; size?: number; onPress?: () => void; disabled?: boolean }) {
  const { colors } = useTheme();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [{ width: size, height: size, borderRadius: R.pill, backgroundColor: colors.white, alignItems: 'center', justifyContent: 'center', opacity: disabled ? Z.mutedOpacity : pressed ? Z.pressedOpacity : 1 }, style]}>
    <Icon name={icon} size={size * .4} color={colors.actionRed} />
  </Pressable>;
}

/** Elapsed bar on the Player. */
export function ProgressBar({ fraction, label }: { fraction: number; label?: string }) {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(fraction) ? fraction : 0));
  return <View accessibilityRole="progressbar" accessibilityLabel={label} accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
    style={{ height: Z.player.bar, borderRadius: Z.player.bar / 2, backgroundColor: v17Hall.track }}>
    <View style={{ width: `${clamped * 100}%`, height: Z.player.bar, borderRadius: Z.player.bar / 2, backgroundColor: v17Hall.text }} />
  </View>;
}

/** Text-only control on the Player (−15, +15). */
export function SkipButton({ label, accessibilityLabel, onPress }: { label: string; accessibilityLabel: string; onPress: () => void }) {
  const { colors } = useTheme();
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress} style={styles.skip}>
    <T variant="item" color={colors.meta}>{label}</T>
  </Pressable>;
}

/** A tickable row: label (or Slot) on the left, ring or tick on the right. */
export function CheckRow({ label, slot, checked, onPress }: { label?: string | null; slot: string; checked: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  return <Pressable accessibilityRole="checkbox" accessibilityLabel={label ?? slot} accessibilityState={{ checked }} aria-checked={checked} onPress={onPress} style={styles.checkRow}>
    <View style={{ flex: 1 }}>{label ? <T variant="body">{label}</T> : <Slot label={slot} />}</View>
    {checked ? <Tick place="practice" /> : <View style={[styles.ring, { borderColor: colors.faint }]} />}
  </Pressable>;
}

/** Locked step marker on the path of practice. */
export function LockDot({ style, tint }: Styled & { tint?: string }) {
  const { colors } = useTheme();
  return <View accessibilityLabel="Locked" style={[styles.ring, styles.centred, { borderColor: tint ?? colors.faint }, style]}><Icon name="lock" size={Z.player.lockIcon} color={tint ?? colors.meta} /></View>;
}

const styles = StyleSheet.create({
  inline: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: S.xs, rowGap: S.xxs },
  centred: { alignItems: 'center', justifyContent: 'center' },
  skip: { minWidth: Z.touch, minHeight: Z.touch, alignItems: 'center', justifyContent: 'center' },
  checkRow: { minHeight: Z.row, paddingVertical: S.row, paddingHorizontal: S.cardPad, flexDirection: 'row', alignItems: 'center', gap: S.input },
  ring: { width: Z.player.checkBox, height: Z.player.checkBox, borderRadius: R.pill, borderWidth: Z.controlBorder, flexShrink: 0 },
});
