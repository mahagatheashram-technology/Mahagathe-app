import { Image, StyleSheet, View, useWindowDimensions, type StyleProp, type ViewStyle } from 'react-native';

import { ImageSlot } from '@/components/ui/v17';
import { seriesCovers } from '@/data';
import { v17Radii as R, v17Size as Z, v17Space as S } from '@/theme/tokens';

/** A series' cover illustration, or the dashed slot for a series without one. `compact` is the Wisdom tab card. */
export function SeriesCover({ id, title, compact = false, style }: { id: string; title: string; compact?: boolean; style?: StyleProp<ViewStyle> }) {
  const source = seriesCovers[id]; const { width } = useWindowDimensions();
  // Explicit size: on Android an aspect-ratio box with only side margins came out narrower than the screen.
  const wideWidth = width - 2 * S.gutter;
  if (!source) return compact
    ? <ImageSlot compact place="wisdom" icon="bookText" radius="control" caption={`Cover · ${title}`} style={style} />
    : <ImageSlot place="wisdom" icon="bookText" ratio={Z.imageWide} caption={`Illustration · ${title}`} style={style} />;
  return <View style={[compact ? styles.compact : [styles.wide, { width: wideWidth, height: wideWidth / Z.imageWide }], style]}>
    <Image source={source} accessibilityLabel={`Illustration for ${title}`} accessibilityIgnoresInvertColors resizeMode="cover" style={fill} />
  </View>;
}
const styles = StyleSheet.create({
  compact: { width: '100%', aspectRatio: 3 / 2, borderRadius: R.control, overflow: 'hidden' },
  wide: { borderRadius: R.card, overflow: 'hidden' },
});
/** Explicit size: on web an absolute-fill Image keeps the asset's own pixel size. */
const fill = { width: '100%', height: '100%' } as const;
