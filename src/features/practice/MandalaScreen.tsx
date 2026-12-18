import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useCurrentTime, useMandala, usePracticeCount } from '@/data';
import { formatStartDate } from '@/features/sadhana/format';
import { BottomActions, Button, Card, DetailHeader, LampRing, Screen, Skeleton, T } from '@/components/ui/v17';
import { v17Size as Z, v17Space as S } from '@/theme/tokens';
import { BEGIN_PRACTICE, MANDALA_COMMITMENT, MANDALA_COMPLETE, MANDALA_RESTART, MANDALA_RULES } from './copy';

function lastPracticeLabel(value: string, now: number) {
  const indiaDay = (date: number) => Math.floor((date + 330 * 60000) / 86400000);
  const parsed = value.length === 10 ? Date.parse(`${value}T00:00:00+05:30`) : Date.parse(value);
  const ago = indiaDay(now) - indiaDay(parsed);
  return ago === 0 ? 'today' : ago === 1 ? 'yesterday' : formatStartDate(value.slice(0, 10));
}

/** The Mandala: forty lamps, the commitment and the approved rules (D-23, S27). */
export default function MandalaScreen() {
  const router = useRouter();
  const count = usePracticeCount();
  const mandala = useMandala();
  const now = useCurrentTime();
  const lit = count?.lit ?? 0;
  // A Mandala with earlier sittings but no lamps lit now was broken by a missed day (D-23).
  const restarted = count !== undefined && lit === 0 && !!mandala?.lastSittingAt;
  const sub = count === undefined || lit === 0 || !mandala ? null
    : `Begun ${formatStartDate(mandala.startDate)}.${mandala.lastSittingAt ? ` Last practice ${lastPracticeLabel(mandala.lastSittingAt, now)}.` : ''}`;
  return <Screen place="practice" footer={<BottomActions>
    <Button icon="play" label={BEGIN_PRACTICE} disabled={count === undefined} onPress={() => router.push('/practice/checklist')} />
  </BottomActions>}>
    <DetailHeader backLabel="Practice" />
    <View style={styles.title}>
      <T variant="title">Samatha Mandala</T>
      <T variant="body" tone="meta">{MANDALA_COMMITMENT}</T>
      {sub ? <T variant="body" tone="meta">{sub}</T> : null}
      {restarted ? <T variant="body">{MANDALA_RESTART}</T> : null}
    </View>
    <View style={styles.ring}>{count === undefined ? <Skeleton width={Z.player.mandalaRing} height={Z.player.mandalaRing} /> : <LampRing lit={lit} size={Z.player.mandalaRing} place="practice" />}</View>
    <Card style={styles.rules}>
      <T variant="body">{MANDALA_RULES}</T>
    </Card>
    {count && count.lit >= count.total ? <T variant="body" tone="meta" style={styles.done}>{MANDALA_COMPLETE}</T> : null}
  </Screen>;
}
const styles = StyleSheet.create({
  title: { paddingHorizontal: S.gutter, paddingTop: S.header, gap: S.xs },
  ring: { alignItems: 'center', paddingTop: S.cardPad + S.xxs },
  done: { marginHorizontal: S.gutter, marginBottom: S.actionTop },
  rules: { marginHorizontal: S.gutter, marginTop: S.actionTop, marginBottom: S.actionTop },
});
