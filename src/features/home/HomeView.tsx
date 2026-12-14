import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Portrait } from '@/components/ui/Portrait';
import { Button, Card, CardRows, Emblem, ListRow, MoreLink, Screen, Sheet, Skeleton, T, TabHeader } from '@/components/ui/v17';
import { SAMATHA_MEANING, formatDay, greetingLines, useGunaSummary, type HomeLamps, type Riddle } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Area, v17Size as Z, v17Space as S } from '@/theme/tokens';
import { FeatureCard } from './FeatureCard';
import { RiddleCard } from './RiddleCard';

export type HomeViewProps = {
  loading?: boolean; name?: string; /** Kept for older callers; Home now always greets with "Samatha" (HOM-01). */ greeting?: string; lamps: HomeLamps;
  word: { id: string; text: string } | null | undefined; riddle: Riddle | null | undefined; onAnswer: (choice: string | null) => void;
  reading: { id: string; title: string; mark: string; number: number; total?: number } | null | undefined;
};
/** HOM-03: an accessible, dismissible explanation of "Samatha" beside the greeting. */
function SamathaInfo() {
  const { colors } = useTheme(); const [open, setOpen] = useState(false);
  return <>
    <Pressable accessibilityRole="button" accessibilityLabel="What Samatha means" hitSlop={S.md} onPress={() => setOpen(true)} style={styles.info}>
      <Icon name="info" size={Z.smallIcon} color={colors.meta} strokeWidth={2} />
    </Pressable>
    <Sheet visible={open} onClose={() => setOpen(false)} title="Samatha" scrollable={false}>
      <T variant="body">{SAMATHA_MEANING}</T>
      <Button label="Close" kind="tertiary" onPress={() => setOpen(false)} />
    </Sheet>
  </>;
}

/** Home: today's practice, the Gunometer, Mahamuni's words, the riddle, the story to continue, About and Lineage. No events here. */
export function HomeView({ loading = false, name, lamps, word, riddle, onAnswer, reading }: HomeViewProps) {
  const router = useRouter(); const guna = useGunaSummary();
  // HOM-01 / HOM-02: "Samatha" with its meaning, then "[Name] Bandhu".
  const lines = greetingLines(name);
  const header = <TabHeader title={lines.first} titleAfter={<SamathaInfo />} title2={lines.second} meta="A day to live consciously" />;
  // HOM-05 / HOM-06: the same resume source as Wisdom (D07: a finished episode resumes at the next).
  const readingRow = <ListRow title={reading ? reading.title : 'Start Episode 1'} mark={reading ? reading.mark : 'आदि'}
    meta={reading ? `Continue Reading · episode ${reading.number}${reading.total ? ` of ${reading.total}` : ''}` : 'Mahābhārata, a short episode a day'}
    accessibilityLabel={reading ? `Continue Reading, ${reading.title}, episode ${reading.number}` : 'Start Episode 1, Mahābhārata'}
    onPress={() => router.push(`/episode/${reading ? reading.id : 'adi-e1'}`)} />;
  // R2-HOM-05: Mahamuni's Words for Today, one daily Vākyam in its own card, opening the full teaching.
  const wordCard = <Card style={styles.card}>
    <T variant="eyebrow">Mahamuni’s Words for Today</T>
    {word === undefined ? <>
      <Skeleton width="92%" height={v17Area.loadingQuote} style={{ marginTop: S.row }} /><Skeleton width="70%" height={v17Area.loadingQuote} style={{ marginTop: S.md }} />
    </> : word ? <>
      <T variant="quote" style={{ marginTop: S.sm }}>“{word.text}”</T>
      <MoreLink onPress={() => router.push(`/vakyam/${word.id}`)}>Read the full teaching</MoreLink>
    </> : <T variant="meta" style={{ marginTop: S.sm }}>Mahamuni’s words for today will appear here when they are ready.</T>}
  </Card>;
  // R2-HOM-06 / R2-GUN-01: the Gunometer near the top of Home.
  const gunometer = <CardRows style={styles.rows}>
    <ListRow mark="गुण" title={guna ? `Your guna: ${guna.strand.charAt(0).toUpperCase()}${guna.strand.slice(1)}` : 'Understand Your Nature'}
      meta={guna ? `From the Gunometer · ${formatDay(guna.date)}` : 'The Gunometer · about five minutes, private'}
      onPress={() => router.push(guna ? '/gunometer/result' : '/gunometer/intro')} />
  </CardRows>;
  if (loading) return <Screen place="home">
    {header}
    <FeatureCard lamps={lamps} loading />
    <Card style={styles.card}>
      <Skeleton width="40%" height={v17Area.loadingMeta} /><Skeleton width="92%" height={v17Area.loadingQuote} style={{ marginTop: S.row }} /><Skeleton width="70%" height={v17Area.loadingQuote} style={{ marginTop: S.md }} />
    </Card>
    <RiddleCard riddle={undefined} onAnswer={onAnswer} loading />
  </Screen>;
  // R2-HOM-04: one layout for every state. The riddle card stays in the same place before and after answering,
  // and shows the answered state itself (it used to vanish on the first-day layout and reappear elsewhere).
  return <Screen place="home" contentStyle={{ paddingBottom: S.gutter }}>
    {header}
    <FeatureCard lamps={lamps} />
    {gunometer}
    {wordCard}
    <RiddleCard riddle={riddle} onAnswer={onAnswer} />
    <CardRows style={styles.rows}>
      {readingRow}
      {/* R2-HOM-03: no subtitle under this title. */}
      <ListRow title="Meet the Most Venerable Mahamuni" lead={<Portrait size={v17Area.avatarPhoto} />} onPress={() => router.push('/lineage')} />
    </CardRows>
    {/* R2-HOM-06 / R2-ABT-01: About Mahagathe and Our Lineage are reached from Home. */}
    <CardRows style={styles.rows}>
      <ListRow lead={<Emblem size={Z.tick} />} title="About Mahagathe" meta="We make authenticity popular." onPress={() => router.push('/about')} />
      <ListRow lead={<Portrait size={Z.lead} />} title="Our Lineage" meta="The Guru Paramparā of the Rudra Sampradāya" onPress={() => router.push('/lineage')} />
    </CardRows>
  </Screen>;
}
const styles = StyleSheet.create({
  card: { marginHorizontal: S.gutter, marginTop: S.cardGap },
  rows: { marginHorizontal: S.gutter, marginTop: S.cardGap },
  info: { width: Z.touch, height: Z.touch, alignItems: 'center', justifyContent: 'center' },
});
