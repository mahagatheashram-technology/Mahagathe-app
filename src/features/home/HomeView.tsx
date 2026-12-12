import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Portrait } from '@/components/ui/Portrait';
import { CardRows, ListRow, MoreLink, Screen, Skeleton, T, TabHeader } from '@/components/ui/v17';
import type { HomeLamps, Riddle } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Area, v17Size as Z, v17Space as S } from '@/theme/tokens';
import { FeatureCard } from './FeatureCard';
import { RiddleCard } from './RiddleCard';

export type HomeViewProps = {
  loading?: boolean; name?: string; greeting: string; lamps: HomeLamps;
  word: { id: string; text: string } | null | undefined; riddle: Riddle | null | undefined; onAnswer: (choice: string | null) => void;
  reading: { id: string; title: string; mark: string; number: number; total?: number } | null | undefined;
};
/** Home: today's practice, Mahamuni's word, the riddle, and the story to continue. No events here. */
export function HomeView({ loading = false, name, greeting, lamps, word, riddle, onAnswer, reading }: HomeViewProps) {
  const router = useRouter(); const { colors } = useTheme();
  const title = name ? `${greeting}, ${name}` : greeting;
  const wordBlock = (top: number) => <View style={[styles.word, { marginTop: top }]}>
    <T variant="eyebrow">Mahamuni’s word for today</T>
    {word === undefined ? <>
      <Skeleton width="92%" height={v17Area.loadingQuote} style={{ marginTop: S.row }} /><Skeleton width="70%" height={v17Area.loadingQuote} style={{ marginTop: S.md }} />
    </> : word ? <>
      <T variant="quote" style={{ marginTop: S.sm }}>“{word.text}”</T>
      <MoreLink onPress={() => router.push(`/vakyam/${word.id}`)}>What it means</MoreLink>
    </> : <T variant="meta" style={{ marginTop: S.sm }}>Mahamuni’s word for today will appear here when it is ready.</T>}
  </View>;
  if (loading) return <Screen place="home">
    <TabHeader title={title} meta="A day to live consciously" />
    <FeatureCard lamps={lamps} loading />
    <View style={[styles.word, { marginTop: S.sectionTop }]}>
      <Skeleton width="40%" height={v17Area.loadingMeta} /><Skeleton width="92%" height={v17Area.loadingQuote} style={{ marginTop: S.row }} /><Skeleton width="70%" height={v17Area.loadingQuote} style={{ marginTop: S.md }} />
    </View>
    <RiddleCard riddle={undefined} onAnswer={onAnswer} loading />
  </Screen>;
  return <Screen place="home" contentStyle={{ paddingBottom: S.gutter }}>
    <TabHeader title={title} meta="A day to live consciously" />
    <FeatureCard lamps={lamps} />
    {lamps.firstDay ? <>
      <CardRows style={styles.rows}>
        <ListRow title="Start episode 1" meta="Mahābhārata, a short episode a day" mark="आदि" onPress={() => router.push('/episode/adi-e1')} />
        {/* Not every text in the app is his (riddles and episodes are editorial), so the row no longer says so. */}
        <ListRow title="Meet the Most Venerable Mahamuni" meta="The teacher of Mahagathe Ashram." lead={<Portrait size={v17Area.avatarPhoto} />} onPress={() => router.push('/lineage')} />
      </CardRows>
      {riddle?.revealed ? <View style={styles.answered} accessible accessibilityLabel="You answered today’s riddle. A new one comes tomorrow.">
        <Icon name="check" size={Z.smallIcon} color={colors.meta} strokeWidth={2.2} /><T variant="meta" style={{ flex: 1 }}>You answered today’s riddle. A new one comes tomorrow.</T>
      </View> : null}
      {wordBlock(S.gutter)}
      {riddle === undefined || (riddle && !riddle.revealed) ? <RiddleCard riddle={riddle} onAnswer={onAnswer} /> : null}
    </> : <>
      {wordBlock(S.sectionTop)}
      <RiddleCard riddle={riddle} onAnswer={onAnswer} />
      {reading ? <CardRows style={styles.rows}><ListRow title={reading.title} mark={reading.mark} meta={`Continue reading · episode ${reading.number}${reading.total ? ` of ${reading.total}` : ''}`} onPress={() => router.push(`/episode/${reading.id}`)} /></CardRows> : null}
    </>}
  </Screen>;
}
const styles = StyleSheet.create({
  word: { marginHorizontal: S.gutter + S.xs },
  rows: { marginHorizontal: S.gutter, marginTop: S.cardGap },
  answered: { marginHorizontal: S.gutter + S.xs, marginTop: S.header, flexDirection: 'row', alignItems: 'center', gap: S.md },
});
