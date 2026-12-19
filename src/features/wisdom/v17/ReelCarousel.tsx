import { Image, Linking, Pressable, ScrollView, StyleSheet } from 'react-native';

import { Card, CardRows, ListRow, SectionTitle, T } from '@/components/ui/v17';
import { INSTAGRAM_PROFILE_URL, TOP_REELS } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Radii as R, v17Space as S, v17Wisdom as W } from '@/theme/tokens';

/** "Watch on Instagram": hand-picked reels, each opening in Instagram, then the profile link.
 * With no reels yet, only the profile link shows, just under YouTube's. */
export function ReelCarousel() {
  const { place } = useTheme(); const wisdom = place('wisdom');
  const open = (url: string) => { void Linking.openURL(url); };
  return <>
    {TOP_REELS.length ? <SectionTitle>Watch on Instagram</SectionTitle> : null}
    {TOP_REELS.length ? <ScrollView horizontal style={styles.strip} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row} decelerationRate="fast" snapToInterval={W.reelWidth + S.cardGap}>
      {TOP_REELS.map(r => <Pressable key={r.url} accessibilityRole="link" accessibilityLabel={`${r.title}, opens Instagram`} onPress={() => open(r.url)}>
        <Card padded={false} style={styles.card}>
          {/* Instagram's covers already carry a play mark. */}
          <Image source={r.cover} accessibilityIgnoresInvertColors resizeMode="cover" style={[styles.cover, { backgroundColor: wisdom.soft }]} />
          <T variant="meta" numberOfLines={2} style={styles.title}>{r.title}</T>
        </Card>
      </Pressable>)}
    </ScrollView> : null}
    <CardRows style={TOP_REELS.length ? styles.all : styles.only}>
      <ListRow icon="instagram" tint={wisdom.accent} title="Follow us on Instagram" meta="@mahagathe" onPress={() => open(INSTAGRAM_PROFILE_URL)} />
    </CardRows>
  </>;
}
const styles = StyleSheet.create({
  strip: { flexGrow: 0 }, row: { paddingHorizontal: S.gutter, gap: S.cardGap },
  card: { width: W.reelWidth, overflow: 'hidden' },
  cover: { width: W.reelWidth, height: W.reelHeight, borderTopLeftRadius: R.card, borderTopRightRadius: R.card },
  title: { padding: S.row },
  all: { marginHorizontal: S.gutter, marginTop: S.cardGap },
  only: { marginHorizontal: S.gutter, marginTop: S.cardGap },
});
