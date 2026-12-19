import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Gutter, QuoteCard, asHref, useWisdomBack } from './parts';
import { Icon } from '@/components/ui/Icon';
import { Chip, DetailHeader, ImageSlot, Screen, T } from '@/components/ui/v17';
import { SAVED_FILTERS, useToggleSaved, useSaved, type SavedFilter } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Sangha as G, v17Size as Z, v17Space as S, v17Wisdom as W } from '@/theme/tokens';

/** `/saved`: bookmarked words and episodes, with All / Vākyams / Episodes filters. */
export function SavedScreen() {
  const back = useWisdomBack(); const router = useRouter(); const { colors, place } = useTheme();
  const [filter, setFilter] = useState<SavedFilter>('all');
  const toggleSaved = useToggleSaved();
  const { counts, entries } = useSaved(filter);
  return <Screen place="wisdom">
    <DetailHeader backLabel="Wisdom" onBack={back} />
    <View style={styles.title}>
      <T variant="title">Saved</T>
      <T variant="body" color={colors.meta} style={styles.sub}>Words and episodes you bookmarked.</T>
    </View>
    <View style={styles.chips} accessibilityRole="radiogroup">
      {SAVED_FILTERS.map(f => <Chip key={f.value} label={f.value === 'all' ? `All ${counts.all}` : f.label} selected={filter === f.value} onPress={() => setFilter(f.value)} />)}
    </View>
    <Gutter top={S.header}>
      {entries.length ? <QuoteCard>
        {entries.map((entry, i) => <View key={`${entry.kind}-${entry.id}`} style={[styles.row, i ? { borderTopWidth: Z.border, borderTopColor: colors.hairline } : null]}>
          {entry.kind === 'episode' ? <ImageSlot compact place="wisdom" icon="bookText" radius="control" width={G.thumbWidth} height={G.thumb} caption="Episode cover" /> : null}
          <Pressable accessibilityRole="link" accessibilityLabel={`${entry.title}. ${entry.meta}`} onPress={() => router.push(asHref(entry.href))} style={styles.copy}>
            <T variant={entry.kind === 'vakyam' ? 'quote' : 'item'} style={entry.kind === 'vakyam' ? styles.quote : undefined}>{entry.title}</T>
            <T variant="meta" style={styles.meta}>{entry.meta}</T>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={`Remove from saved: ${entry.title}`} onPress={() => toggleSaved(entry.kind, entry.id)} style={styles.remove}>
            <Icon name="savef" size={W.bullet} color={place('wisdom').accent} />
          </Pressable>
        </View>)}
      </QuoteCard> : <View style={styles.empty}>
        <T variant="section">{counts.all ? 'Nothing here yet' : 'Nothing saved yet'}</T>
        <T variant="body" color={colors.meta} style={styles.sub}>Tap the bookmark on a word or an episode to keep it here.</T>
      </View>}
    </Gutter>
    <View style={{ height: S.actionBottom }} />
  </Screen>;
}
const styles = StyleSheet.create({
  title: { paddingHorizontal: W.textPad, paddingTop: S.header }, sub: { marginTop: S.sm },
  chips: { flexDirection: 'row', gap: S.md, paddingHorizontal: S.gutter, paddingTop: S.header }, row: { flexDirection: 'row', alignItems: 'flex-start', gap: S.row, paddingVertical: S.input, paddingLeft: S.cardPad },
  copy: { flex: 1, minWidth: 0 }, quote: { fontSize: W.quoteRow, lineHeight: W.quoteRow * 1.4 }, meta: { marginTop: S.xs },
  remove: { width: Z.touch, minHeight: Z.touch, alignItems: 'center', justifyContent: 'center', marginTop: -S.sm }, empty: { paddingVertical: S.sectionTop },
});
