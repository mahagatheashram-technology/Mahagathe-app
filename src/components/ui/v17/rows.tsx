import { Children, type ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { Icon, type IconName } from '../Icon';
import { T } from './Text';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Radii as R, v17Size as Z, v17Space as S } from '@/theme/tokens';

type Container = { children: ReactNode; style?: StyleProp<ViewStyle> };
export function Card({ children, style, padded = true }: Container & { padded?: boolean }) {
  const { colors } = useTheme();
  return <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.hairline, padding: padded ? S.cardPad : 0 }, style]}>{children}</View>;
}
export function CardRows({ children, style }: Container) {
  const { colors } = useTheme();
  return <Card padded={false} style={[{ overflow: 'hidden' }, style]}>
    {Children.toArray(children).filter(Boolean).map((child, i) => <View key={typeof child === 'object' && 'key' in child ? child.key : i} style={i ? { borderTopWidth: Z.border, borderTopColor: colors.hairline } : undefined}>{child}</View>)}
  </Card>;
}
/**
 * A Devanagari word in the 34 pt lead slot. It never wraps: one line, shrunk to fit, and drawn a little wider than the slot
 * (equal negative margins) so a three-letter word like आदि keeps its size without moving the title.
 */
export function LeadMark({ children, style, color }: { children: string; style?: StyleProp<TextStyle>; color?: string }) {
  return <T variant="devanagari" color={color} numberOfLines={1} ellipsizeMode="clip" adjustsFontSizeToFit minimumFontScale={Z.markMinScale}
    style={[styles.leadMark, style]}>{children}</T>;
}
export type ListRowProps = {
  title: string; meta?: ReactNode; icon?: IconName; mark?: string; lead?: ReactNode;
  right?: ReactNode | 'chevron' | 'none'; onPress?: () => void; accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>; titleColor?: string;
  /** Place accent for the lead icon or Devanagari mark. */
  tint?: string;
  /** Inline node after the title text, e.g. a Slot. */
  titleAfter?: ReactNode;
};
export function ListRow({ title, meta, icon, mark, lead, right = 'chevron', onPress, accessibilityLabel, style, titleColor, titleAfter, tint }: ListRowProps) {
  const { colors } = useTheme();
  const content = <>
    {lead != null || icon || mark ? <View style={styles.lead}>{lead ?? (mark ? <LeadMark color={tint}>{mark}</LeadMark> : icon ? <Icon name={icon} size={Z.icon} color={tint ?? colors.meta} strokeWidth={1.7} /> : null)}</View> : null}
    <View style={styles.copy}>{titleAfter ? <View style={styles.titleLine}><T variant="item" color={titleColor}>{title}</T>{titleAfter}</View> : <T variant="item" color={titleColor}>{title}</T>}{typeof meta === 'string' ? <T variant="meta">{meta}</T> : meta}</View>
    {right === 'chevron' ? <Icon name="chevronRight" size={Z.smallIcon} color={colors.faint} /> : right === 'none' ? null : right}
  </>;
  return onPress ? <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? [title, typeof meta === 'string' ? meta : null].filter(Boolean).join(', ')} onPress={onPress} style={[styles.row, style]}>{content}</Pressable>
    : <View style={[styles.row, style]}>{content}</View>;
}
export function FactRow({ icon, title, body, style }: { icon: IconName; title: string; body: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return <View style={[styles.fact, style]}><View style={styles.lead}><Icon name={icon} size={Z.icon} color={colors.meta} strokeWidth={1.7} /></View>
    <View style={styles.copy}><T variant="item">{title}</T>{typeof body === 'string' ? <T variant="meta" style={{ fontSize: Z.smallText }}>{body}</T> : body}</View>
  </View>;
}
const styles = StyleSheet.create({
  card: { borderWidth: Z.border, borderRadius: R.card },
  row: { minHeight: Z.row, paddingVertical: S.row, paddingHorizontal: S.cardPad, flexDirection: 'row', alignItems: 'center', gap: S.cardGap },
  fact: { paddingVertical: S.row, paddingHorizontal: S.cardPad, flexDirection: 'row', alignItems: 'flex-start', gap: S.cardGap },
  lead: { width: Z.lead, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  leadMark: { width: Z.lead + 2 * Z.markBleed, maxWidth: Z.lead + 2 * Z.markBleed, marginHorizontal: -Z.markBleed, textAlign: 'center', flexShrink: 0 },
  copy: { flex: 1, minWidth: 0 },
  titleLine: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: S.md },
});
