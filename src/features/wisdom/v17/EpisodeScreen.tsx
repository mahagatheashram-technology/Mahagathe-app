import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import { Gutter, YuvaInvitation, useWisdomBack } from './parts';
import { BottomActions, Button, Card, CircleButton, DetailHeader, ImageSlot, Option, Screen, Sheet, T } from '@/components/ui/v17';
import { READING_SIZES, setReadingSize, toggleSaved, useEpisode, useIsSaved, useReadingPosition, useReadingSize, useSaveReadingPosition } from '@/data';
import { v17Size as Z, v17Space as S, v17Wisdom as W } from '@/theme/tokens';

const SAVE_EVERY_MS = 800;
/** A position this close to the end counts as finished, so the episode reopens at the top. */
const FINISHED = .98;

/** `/episode/[id]`: reading page with Save and Aa in the header. Mount with key={id}. */
export function EpisodeScreen({ episodeId }: { episodeId: string }) {
  const router = useRouter(); const back = useWisdomBack();
  const episode = useEpisode(episodeId); const next = useEpisode(episode?.nextEpisodeId ?? undefined);
  const saved = useIsSaved('episode', episodeId); const size = useReadingSize(); const [sizeSheet, setSizeSheet] = useState(false);
  const position = useReadingPosition(episodeId); const savePosition = useSaveReadingPosition();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const progress = useRef(position ?? 0); const dims = useRef({ content: 0, viewport: 0 });
  const restoreTo = useRef(position); const restored = useRef(false); const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flush = useCallback(() => { if (timer.current) clearTimeout(timer.current); timer.current = null; void savePosition(episodeId, progress.current).catch(() => undefined); }, [episodeId, savePosition]);
  // Opening counts as "last read"; leaving saves the latest place.
  useEffect(() => { flush(); return flush; }, [flush]);
  const tryRestore = () => {
    const { content, viewport } = dims.current; const target = restoreTo.current;
    if (restored.current || target === undefined || !content || !viewport) return;
    restored.current = true;
    if (target > 0 && target < FINISHED) scroll.current?.scrollTo({ y: target * Math.max(1, content - viewport), animated: false });
  };
  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent; const room = contentSize.height - layoutMeasurement.height;
    if (room <= 0 || !restored.current) return;
    progress.current = Math.min(1, Math.max(0, contentOffset.y / room));
    if (!timer.current) timer.current = setTimeout(flush, SAVE_EVERY_MS);
  };
  const header = <DetailHeader backLabel={episode?.seasonTitle ?? 'Wisdom'} onBack={back} right={episode ? <View style={styles.tools}>
    <CircleButton icon={saved ? 'savef' : 'save'} accessibilityLabel={saved ? 'Remove from saved' : 'Save episode'} selected={saved} onPress={() => toggleSaved('episode', episode.id)} />
    <CircleButton label="Aa" accessibilityLabel="Text size" onPress={() => setSizeSheet(true)} />
  </View> : undefined} />;
  if (!episode) return <Screen place="wisdom">{header}<T variant="body" style={styles.pad}>{episode === undefined ? 'Loading…' : 'This episode is not available yet.'}</T></Screen>;
  const fontSize = W.readingSizes[size];
  return <Screen place="wisdom" scrollRef={scroll} scrollProps={{ onScroll, scrollEventThrottle: 100, onContentSizeChange: (_w, h) => { dims.current.content = h; tryRestore(); }, onLayout: e => { dims.current.viewport = e.nativeEvent.layout.height; tryRestore(); } }}>
    {header}
    <ImageSlot place="wisdom" icon="bookText" ratio={Z.imageWide} caption={`Illustration · ${episode.title}`} style={styles.cover} />
    <View style={styles.head}>
      <T variant="meta">Episode {episode.number} of {episode.totalInSeason}, about {episode.readMinutes} {episode.readMinutes === 1 ? 'minute' : 'minutes'}</T>
      <T variant="title" style={styles.title}>{episode.title}</T>
      <View style={styles.paragraphs}>{episode.paragraphs.map((p, i) => <T key={i} variant="reading" style={{ fontSize, lineHeight: fontSize * W.readingLine }}>{p}</T>)}</View>
      <T variant="caption" style={styles.source}>Based on the BORI Critical Edition, from Bibek Debroy’s translation · {episode.boriRange}</T>
      {episode.reviewStatus ? <T variant="caption" style={styles.source}>Draft for review · {episode.reviewStatus}</T> : null}
    </View>
    <Gutter top={S.gutter}><Card>
      <T variant="eyebrow">To reflect on</T>
      <T variant="quote" style={styles.reflect}>{episode.reflection}</T>
    </Card></Gutter>
    <YuvaInvitation />
    <View style={{ flexGrow: 1 }} />
    <BottomActions>
      {next ? <Button label={`Next: ${next.title}`} onPress={() => router.replace(`/episode/${next.id}`)} />
        : <Button label="Back to Mahābhārata" onPress={() => router.replace('/series/mahabharata')} />}
    </BottomActions>
    <Sheet visible={sizeSheet} onClose={() => setSizeSheet(false)} title="Text size" scrollable={false}>
      {READING_SIZES.map(option => <Option key={option.value} label={option.label} selected={option.value === size} onPress={() => { setReadingSize(option.value); setSizeSheet(false); }} accessibilityLabel={`${option.label} text`} />)}
    </Sheet>
  </Screen>;
}
const styles = StyleSheet.create({
  cover: { marginHorizontal: S.gutter, marginTop: S.header }, tools: { flexDirection: 'row', gap: S.xs }, pad: { padding: S.gutter },
  head: { paddingHorizontal: W.textPad, paddingTop: S.row + S.xxs * 3 }, title: { marginTop: S.xs },
  paragraphs: { marginTop: S.header, gap: S.header }, source: { marginTop: S.header },
  reflect: { marginTop: S.sm, fontSize: W.quoteRow, lineHeight: W.quoteRow * 1.4 },
});
