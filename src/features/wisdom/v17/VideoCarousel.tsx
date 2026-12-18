import { Image, Linking, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Card, ListRow, CardRows, SectionTitle, T } from '@/components/ui/v17';
import { TOP_VIDEOS, YOUTUBE_CHANNEL_URL, youtubeThumbUrl, youtubeWatchUrl } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Radii as R, v17Size as Z, v17Space as S, v17Wisdom as W } from '@/theme/tokens';

/** "Watch on YouTube": the channel's most-watched videos. Each opens in YouTube. */
export function VideoCarousel() {
  const { colors, place } = useTheme(); const wisdom = place('wisdom');
  const open = (url: string) => { void Linking.openURL(url); };
  return <>
    <SectionTitle>Watch on YouTube</SectionTitle>
    <ScrollView horizontal style={styles.strip} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row} decelerationRate="fast" snapToInterval={W.videoWidth + S.cardGap}>
      {TOP_VIDEOS.map(v => <Pressable key={v.id} accessibilityRole="link" accessibilityLabel={`${v.title}, ${v.minutes} minutes, opens YouTube`} onPress={() => open(youtubeWatchUrl(v.id))}>
        <Card padded={false} style={styles.card}>
          <View>
            <Image source={{ uri: youtubeThumbUrl(v.id) }} accessibilityIgnoresInvertColors resizeMode="cover" style={[styles.thumb, { backgroundColor: wisdom.soft }]} />
            <View style={[styles.play, { backgroundColor: colors.photoPill }]}><Icon name="play" size={Z.icon - 4} color={colors.photoInk} strokeWidth={2} /></View>
            <View style={[styles.time, { backgroundColor: colors.photoPill }]}><T variant="caption" color={colors.photoInk}>{v.minutes} min</T></View>
          </View>
          <T variant="item" numberOfLines={2} style={styles.title}>{v.title}</T>
        </Card>
      </Pressable>)}
    </ScrollView>
    <CardRows style={styles.all}>
      <ListRow icon="video" tint={wisdom.accent} title="More on our YouTube channel" meta="@Mahagathe" onPress={() => open(YOUTUBE_CHANNEL_URL)} />
    </CardRows>
  </>;
}
const styles = StyleSheet.create({
  strip: { flexGrow: 0 }, row: { paddingHorizontal: S.gutter, gap: S.cardGap },
  card: { width: W.videoWidth, overflow: 'hidden' },
  thumb: { width: W.videoWidth, aspectRatio: 16 / 9, borderTopLeftRadius: R.card, borderTopRightRadius: R.card },
  play: { position: 'absolute', left: S.md, bottom: S.md, width: Z.touch - S.md, height: Z.touch - S.md, borderRadius: R.pill, alignItems: 'center', justifyContent: 'center' },
  time: { position: 'absolute', right: S.md, bottom: S.md, paddingHorizontal: S.md, paddingVertical: S.xxs, borderRadius: R.pill },
  title: { padding: S.row, minHeight: W.videoTitleHeight },
  all: { marginHorizontal: S.gutter, marginTop: S.cardGap },
});
