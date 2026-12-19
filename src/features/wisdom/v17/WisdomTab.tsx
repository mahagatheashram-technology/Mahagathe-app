import { useRouter } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { QuoteCard, QuoteRow, Gutter, asHref, semibold } from './parts';
import { Icon, type IconName } from '@/components/ui/Icon';
import { ListRow, CardRows, Card, SearchBar, SectionTitle, Screen, T, TabHeader } from '@/components/ui/v17';
import { Portrait } from '@/components/ui/Portrait';
import { HELP_TOPICS, formatDay, useContinueReading, useExternalLinks, useGunaSummary, useRecentVakyams, useSaved, useSeries, useSession, useTodayVakyam, type HelpTopic } from '@/data';
import { useOpenSaptagita } from '@/features/wisdom/useSaptagita';
import { SeriesCover } from './SeriesCover';
import { ReelCarousel } from './ReelCarousel';
import { VideoCarousel } from './VideoCarousel';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Size as Z, v17Space as S, v17Wisdom as W } from '@/theme/tokens';

const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
/** WIS-04 (proposed icons): flower, briefcase, people, signpost. The label always shows beside the icon. */
const TOPIC_ICONS: Record<HelpTopic, IconName> = { 'finding-peace': 'flower', 'work-pressure': 'briefcase', 'relationship-challenges': 'people', 'making-decisions': 'signpost' };

export function WisdomTab() {
  const router = useRouter(); const theme = useTheme(); const wisdom = theme.place('wisdom');
  // D04: today's word is on Home; Wisdom keeps the earlier ones.
  const today = useTodayVakyam(); const resume = useContinueReading(); const { canUsePersonalFeatures: member } = useSession();
  const recent = useRecentVakyams(today?.id ?? undefined, 3); const series = useSeries(); const guna = useGunaSummary();
  const saved = useSaved('all'); const links = useExternalLinks(); const saptagita = useOpenSaptagita(links);
  const reading = resume?.episode;
  return <Screen place="wisdom">
    <TabHeader title="Wisdom" meta="Understand our scriptures. Contemplate their teachings. Bring awareness to your everyday actions." />
    <Gutter top={S.input}><SearchBar tint={wisdom.accent} onPress={() => router.push('/search')} /></Gutter>
    <Gutter top={S.cardPad}><CardRows>
      <ListRow tint={wisdom.accent} mark={reading ? reading.seasonDevanagari : 'आदि'} title={reading ? reading.title : 'Start Episode 1'}
        meta={reading ? <T variant="meta"><T variant="meta" color={wisdom.accent} style={semibold}>Continue Reading</T> · episode {reading.number} of {series?.[0]?.parts.find(p => p.seasonId === reading.seasonId)?.episodeIds?.length ?? '…'}</T> : 'Mahābhārata, a short episode a day'}
        accessibilityLabel={reading ? `Continue reading, ${reading.title}, episode ${reading.number}` : 'Start episode 1, Mahābhārata'}
        onPress={() => router.push(`/episode/${reading ? reading.id : 'adi-e1'}`)} />
      {/* D03: saving is for signed-in readers, so Saved is too. */}
      {member ? <ListRow icon="save" tint={wisdom.accent} title="Saved" meta={saved.counts.all ? `${saved.counts.all} ${saved.counts.all === 1 ? 'word or episode' : 'words and episodes'}` : 'Nothing saved yet'} onPress={() => router.push('/saved')} /> : null}
    </CardRows></Gutter>
    <SectionTitle>Looking for help with</SectionTitle>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tiles}>
      {HELP_TOPICS.map(topic => <Pressable key={topic.id} accessibilityRole="button" accessibilityLabel={`Looking for help with ${topic.label}`} onPress={() => router.push({ pathname: '/search', params: { q: topic.label, topic: topic.id } })}>
        <Card padded={false} style={styles.tile}><Icon name={TOPIC_ICONS[topic.id]} size={Z.icon} color={wisdom.accent} strokeWidth={1.8} /><T variant="item">{topic.label}</T></Card>
      </Pressable>)}
    </ScrollView>
    {recent.length ? <><SectionTitle>Venerable Mahamuni’s words</SectionTitle>
    <Gutter><QuoteCard>
      {recent.map(({ vakyam, meta }, i) => <QuoteRow key={vakyam.id} first={!i} quote={`“${vakyam.text}”`} meta={meta} onPress={() => router.push(`/vakyam/${vakyam.id}`)} />)}
    </QuoteCard></Gutter></> : null}
    <SectionTitle>Series</SectionTitle>
    <View style={styles.grid}>
      {series?.slice(0, 2).map(s => {
        const active = s.status === 'reading' && !!reading;
        const state = s.id === 'mahabharata' ? reading ? `Reading · episode ${reading.number}` : 'Start reading'
          : 'Coming soon';
        return <Pressable key={s.id} accessibilityRole="button" accessibilityLabel={`${s.title}, ${state}`} onPress={() => router.push(`/series/${s.id}`)} style={styles.flex}>
          <Card>
            <SeriesCover compact id={s.id} title={s.title} style={styles.cover} />
            <T variant="devanagari" color={wisdom.accent} style={styles.devanagari}>{s.titleDev}</T>
            <T variant="item" style={styles.seriesTitle}>{s.title}</T>
            <T variant="meta" color={active ? wisdom.accent : undefined} style={active ? semibold : undefined}>{state}</T>
          </Card>
        </Pressable>;
      })}
    </View>
    <VideoCarousel />
    <ReelCarousel />
    <Gutter top={S.sectionTop}><CardRows>
      <ListRow tint={wisdom.accent} mark="गुण" title={guna ? `Your guna: ${cap(guna.strand)}` : 'Understand Your Nature'} meta={guna ? `From the Gunometer · ${formatDay(guna.date)}` : 'The Gunometer'}
        onPress={() => router.push(guna ? '/gunometer/result?from=wisdom' : '/gunometer/intro')} />
      <ListRow tint={wisdom.accent} mark="७" title="Saptagita" meta="Seven verses of the Gita a day. Opens the Saptagita app." onPress={saptagita.open} />
      <ListRow lead={<Portrait size={Z.lead} />} title="Our lineage" meta="From the founding ācārya to Venerable Mahamuni" onPress={() => router.push(asHref('/lineage'))} />
      {/* R2-ABT-01: About Mahagathe moved from here to Home and the first screens. */}
    </CardRows>
    {saptagita.message ? <T variant="meta" accessibilityLiveRegion="polite" style={styles.message}>{saptagita.message}</T> : null}</Gutter>
    <View style={{ height: S.sectionTop }} />
  </Screen>;
}
const styles = StyleSheet.create({
  flex: { flex: 1 },
  tiles: { paddingHorizontal: S.gutter, gap: S.cardGap }, tile: { minWidth: W.topicTileWidth, height: W.topicTileHeight, padding: S.row, justifyContent: 'space-between' },
  cover: { marginBottom: S.input },
  devanagari: { fontSize: W.devanagariSeries, lineHeight: W.devanagariSeries * 1.1 }, grid: { flexDirection: 'row', gap: S.cardGap, paddingHorizontal: S.gutter }, seriesTitle: { marginTop: S.md }, message: { marginTop: S.lg },
});
