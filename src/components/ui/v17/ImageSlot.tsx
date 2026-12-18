import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Icon, type IconName } from '../Icon';
import { T } from './Text';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Radii as R, v17Size as Z, v17Space as S, type Place } from '@/theme/tokens';

export type ImageSlotProps = {
  /** What goes here, e.g. "Photo · Mahamuni teaching". Also the accessibility label. */
  caption: string;
  icon?: IconName; place?: Place;
  /** Width ÷ height of the real image. Ignored when `height` is given. */
  ratio?: number; height?: number; width?: number;
  /** `card` (20, default), `control` (12) or `none` (full-bleed heroes). */
  radius?: 'card' | 'control' | 'none';
  /** Smaller icon and caption for thumbnails. */
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
};
/**
 * A framed stand-in for a photo or illustration, at the size the real image will have: the place's soft colour,
 * a dashed accent edge (like a Slot), a line icon in the place accent and a caption naming the missing image.
 * Swap it for an <Image> with the same box when the picture arrives.
 */
export function ImageSlot({ caption, icon = 'image', place = 'none', ratio = Z.imageRatio, height, width, radius = 'card', compact = false, style }: ImageSlotProps) {
  const theme = useTheme(); const { accent, soft } = theme.place(place);
  // Release builds show only the soft colour: no dashed edge, icon or caption naming the missing picture.
  if (!__DEV__) return <View accessible={false} style={[{ backgroundColor: soft, borderRadius: radius === 'card' ? R.card : radius === 'control' ? R.control : 0 }, height != null ? { height } : { aspectRatio: ratio }, width != null && { width }, radius === 'none' && styles.bleed, style]} />;
  return <View accessible accessibilityRole="image" accessibilityLabel={caption}
    style={[styles.box, { backgroundColor: soft, borderColor: `${accent}${Z.imageEdgeAlpha}`, borderRadius: radius === 'card' ? R.card : radius === 'control' ? R.control : 0 }, height != null ? { height } : { aspectRatio: ratio }, width != null && { width, paddingHorizontal: S.xs }, radius === 'none' && styles.bleed, style]}>
    <Icon name={icon} size={compact ? Z.icon : Z.imageIcon} color={accent} strokeWidth={1.6} />
    <T variant="caption" color={accent} numberOfLines={compact ? 2 : 3} style={[styles.caption, { fontFamily: fonts.uiSemibold }]}>{caption}</T>
  </View>;
}
const styles = StyleSheet.create({
  box: { borderWidth: Z.border, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', gap: S.md, paddingHorizontal: S.cardPad, overflow: 'hidden' },
  bleed: { borderWidth: 0 },
  caption: { textAlign: 'center' },
});
