import { StyleSheet, View } from 'react-native';

import { Button, Card, Skeleton, T } from '@/components/ui/v17';
import type { Riddle } from '@/data';
import { ChoiceGrid } from '@/features/riddle/ChoiceGrid';
import { RiddleReveal } from '@/features/riddle/RiddleReveal';
import { useShareRiddle } from '@/features/riddle/useShareRiddle';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Area, v17Size as Z, v17Space as S } from '@/theme/tokens';

/** Today's riddle on Home. Playable by guests; the answer reveals in place. */
export function RiddleCard({ riddle, onAnswer, loading = false }: { riddle: Riddle | null | undefined; onAnswer: (choice: string | null) => void; loading?: boolean }) {
  const { colors } = useTheme(); const { share, host } = useShareRiddle(riddle);
  if (loading || riddle === undefined) return <Card style={styles.card}>
    <Skeleton width="55%" height={v17Area.loadingMeta} /><Skeleton width="80%" height={v17Area.loadingTitle} style={{ marginTop: S.row }} />
    <View style={styles.skeletons}>{[0, 1, 2, 3].map(i => <Skeleton key={i} width="48%" height={Z.large} style={{ flexGrow: 1 }} />)}</View>
  </Card>;
  if (riddle === null) return <Card style={styles.card}><T variant="eyebrow">Today’s riddle from the Mahabharata</T><T variant="meta" style={{ marginTop: S.sm }}>Today’s riddle will appear here when it is ready.</T></Card>;
  const choices = riddle.choices.map(c => ({ value: c, label: c }));
  return <Card style={styles.card}>
    <T variant="eyebrow">Today’s riddle from the Mahabharata</T>
    {!riddle.revealed ? <>
      <T variant="section" style={styles.question}>{riddle.question}</T>
      <ChoiceGrid choices={choices} columns={2} onChange={choice => onAnswer(choice)} />
      <View style={styles.row}>
        <Button label="Just show me" kind="tertiary" size="small" onPress={() => onAnswer(null)} />
        <Button label="Challenge a friend" kind="tertiary" size="small" icon="share" onPress={share} />
      </View>
    </> : <>
      <T variant="item" color={colors.meta} style={{ marginTop: S.sm }}>{riddle.question}</T>
      {riddle.correct === false ? <ChoiceGrid choices={choices} columns={2} style={{ marginTop: S.row }} state={{ wrong: riddle.choice, right: riddle.answer }} /> : null}
      <RiddleReveal riddle={riddle} />
      <View style={[styles.row, { marginTop: S.row }]}>
        <Button label="Share the answer" kind="secondary" size="small" icon="share" onPress={share} />
        <T variant="caption" style={{ textAlign: 'right' }}>{'New riddle\ntomorrow'}</T>
      </View>
    </>}
    {host}
  </Card>;
}
const styles = StyleSheet.create({
  card: { marginHorizontal: S.gutter, marginTop: S.cardGap, paddingBottom: S.lg },
  question: { marginTop: S.sm, marginBottom: S.input },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: S.sm },
  skeletons: { flexDirection: 'row', flexWrap: 'wrap', gap: S.md, marginTop: S.header },
});
