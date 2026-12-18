import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Gutter, YuvaInvitation, semibold, useWisdomBack } from './parts';
import { Button, CardRows, DetailHeader, ListRow, NumDot, Screen, SectionTitle, T } from '@/components/ui/v17';
import { openToExplorers, useContinueReading, useSeasonEpisodes, useSeasons, useSeriesById, useSession, type Season, type Series } from '@/data';
import { SeriesCover } from './SeriesCover';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Size as Z, v17Space as S, v17Wisdom as W } from '@/theme/tokens';

/** `/series/[id]`: the Mahabharata page as drawn; other series use the same frame until they are designed. */
export function SeriesScreen({ seriesId }: { seriesId: string }) {
  const series = useSeriesById(seriesId); const back = useWisdomBack();
  if (!series) return <Screen place="wisdom">
    <DetailHeader backLabel="Wisdom" onBack={back} />
    <T variant="body" style={styles.pad}>{series === undefined ? 'Loading…' : 'This series is not available yet.'}</T>
  </Screen>;
  return series.id === 'mahabharata' ? <Mahabharata series={series} /> : <OtherSeries series={series} />;
}
function Mahabharata({ series }: { series: Series }) {
  const router = useRouter(); const back = useWisdomBack(); const { colors } = useTheme();
  const seasons = useSeasons(); const published = (seasons ?? []).filter(s => s.status === 'published');
  const first = useSeasonEpisodes(published[0]?.id ?? ''); const resume = useContinueReading();
  const target = resume?.episode ?? first?.[0];
  const coming = (seasons ?? []).filter(s => s.status === 'coming').map(s => `${s.roman} ${s.title}`);
  return <Screen place="wisdom">
    <DetailHeader backLabel="Wisdom" onBack={back} />
    <SeriesCover id={series.id} title={series.title} style={styles.cover} />
    <View style={styles.hero}>
      <T variant="devanagari" style={styles.dev}>{series.titleDev}</T>
      <T variant="title" style={styles.heroTitle}>{series.title}</T>
      <T variant="body" color={colors.meta} style={styles.lede}>{series.description}</T>
      {target ? <Button label={resume ? `Continue episode ${target.number}` : `Start episode ${target.number}`} onPress={() => router.push(`/episode/${target.id}`)} style={styles.start} /> : null}
    </View>
    <YuvaInvitation />
    {published.map(season => <SeasonSection key={season.id} season={season} targetId={target?.id} resuming={!!resume} />)}
    {coming.length ? <>
      <SectionTitle>Still to come</SectionTitle>
      <T variant="meta" style={styles.coming}>{coming.join(' · ')}</T>
    </> : <View style={{ height: S.sectionTop }} />}
  </Screen>;
}
function SeasonSection({ season, targetId, resuming }: { season: Season; targetId?: string; resuming: boolean }) {
  const router = useRouter(); const { place } = useTheme(); const wisdom = place('wisdom');
  const episodes = useSeasonEpisodes(season.id); const { canUsePersonalFeatures: member } = useSession(); const { colors } = useTheme();
  return <>
    <SectionTitle>{`${season.roman}. ${season.title}`}</SectionTitle>
    {season.blurb ? <T variant="meta" style={styles.blurb}>{season.blurb}</T> : null}
    <Gutter><CardRows>
      {(episodes ?? []).map(e => {
        const here = e.id === targetId;
        // MHB-10: past the third episode an Explorer sees a lock; opening it shows the sign-in invitation.
        const locked = !member && !openToExplorers(e);
        return <ListRow key={e.id} title={e.title} lead={<NumDot place="wisdom" filled={here}>{e.number}</NumDot>}
          accessibilityLabel={`Episode ${e.number}, ${e.title}, ${locked ? 'sign in to read' : `${e.readMinutes} ${e.readMinutes === 1 ? 'minute' : 'minutes'}`}`}
          right={locked ? <Icon name="lock" size={Z.smallIcon} color={colors.faint} /> : here ? <T variant="caption" color={wisdom.accent} style={[semibold, styles.here]}>{resuming ? 'Continue' : 'Start here'}</T> : <T variant="meta">{e.readMinutes} min</T>}
          onPress={() => router.push(`/episode/${e.id}`)} />;
      })}
    </CardRows></Gutter>
  </>;
}
function OtherSeries({ series }: { series: Series }) {
  const back = useWisdomBack(); const { colors } = useTheme();
  // Part titles not yet delivered are not shown.
  const parts = series.parts.filter(part => !part.title.startsWith('['));
  return <Screen place="wisdom">
    <DetailHeader backLabel="Wisdom" onBack={back} />
    <SeriesCover id={series.id} title={series.title} style={styles.cover} />
    <View style={styles.hero}>
      <T variant="devanagari" style={styles.dev}>{series.titleDev}</T>
      <T variant="title" style={styles.heroTitle}>{series.title}</T>
      <T variant="item" style={styles.lede}>Coming soon</T>
      {series.description && !series.description.startsWith('[') ? <T variant="body" color={colors.meta} style={styles.lede}>{series.description}</T> : null}
    </View>
    {parts.length ? <><SectionTitle>Parts</SectionTitle>
    <Gutter><CardRows>
      {parts.map(part => <ListRow key={part.number} title={part.title} meta={part.when ? part.when : part.free ? 'Free' : undefined}
        lead={<NumDot place="wisdom" filled={false}>{part.number}</NumDot>}
        right={part.locked && !part.free ? <Icon name="lock" size={Z.smallIcon} color={colors.faint} /> : 'none'} />)}
    </CardRows></Gutter></> : null}
    <View style={{ height: S.sectionTop }} />
  </Screen>;
}
const styles = StyleSheet.create({
  pad: { padding: S.gutter }, cover: { marginHorizontal: S.gutter, marginTop: S.header }, hero: { paddingHorizontal: W.textPad, paddingTop: S.header },
  dev: { fontSize: W.devanagariHero, lineHeight: W.devanagariHero * 1.1 }, heroTitle: { marginTop: S.md },
  lede: { marginTop: S.sm }, start: { marginTop: S.header }, blurb: { marginHorizontal: S.gutter, marginTop: -S.xs, marginBottom: S.lg },
  here: { fontSize: Z.smallText - 2 }, coming: { marginHorizontal: S.gutter, marginBottom: S.actionBottom, fontSize: Z.smallText },
});
