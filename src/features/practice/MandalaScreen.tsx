import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useCurrentTime, useMandala, usePracticeCount } from '@/data';
import { formatStartDate } from '@/features/sadhana/format';
import { BottomActions, Button, CardRows, DetailHeader, LampRing, ListRow, NumDot, Screen, Skeleton, T } from '@/components/ui/v17';
import { v17Size as Z, v17Space as S } from '@/theme/tokens';
import { beginLabel } from './copy';

const rules = [
  ['One practice counts each day.', 'Practise more if you like; the lamp lights once.'],
  ['There is no deadline.', 'A missed day changes nothing. Come back when you can.'],
  ['At forty, the Mandala is complete.', 'Then you can begin another.'],
] as const;

function lastPracticeLabel(value: string, now: number) {
  const indiaDay = (date: number) => Math.floor((date + 330 * 60000) / 86400000);
  const parsed = value.length === 10 ? Date.parse(`${value}T00:00:00+05:30`) : Date.parse(value);
  const ago = indiaDay(now) - indiaDay(parsed);
  return ago === 0 ? 'today' : ago === 1 ? 'yesterday' : formatStartDate(value.slice(0, 10));
}

/** The Mandala: forty lamps and the three rules (wording pending, D-23). */
export default function MandalaScreen() {
  const router = useRouter();
  const count = usePracticeCount();
  const mandala = useMandala();
  const now = useCurrentTime();
  const lit = count?.lit ?? 0;
  const sub = count === undefined ? null
    : lit === 0 || !mandala ? 'Forty lamps, one for each day you practise.'
    : `Begun ${formatStartDate(mandala.startDate)}.${mandala.lastSittingAt ? ` Last practice ${lastPracticeLabel(mandala.lastSittingAt, now)}.` : ''}`;
  return <Screen place="practice" footer={<BottomActions>
    <Button icon="play" label={count ? beginLabel(count.lit, count.total) : 'Begin today’s practice'} disabled={count === undefined} onPress={() => router.push('/practice/checklist')} />
  </BottomActions>}>
    <DetailHeader backLabel="Practice" />
    <View style={styles.title}>
      <T variant="title">Your Mandala</T>
      {sub ? <T variant="body" tone="meta">{sub}</T> : null}
    </View>
    <View style={styles.ring}>{count === undefined ? <Skeleton width={Z.player.mandalaRing} height={Z.player.mandalaRing} /> : <LampRing lit={lit} size={Z.player.mandalaRing} place="practice" />}</View>
    <CardRows style={styles.rules}>
      {rules.map(([title, body], i) => <ListRow key={title} lead={<NumDot place="practice">{i + 1}</NumDot>} title={title} meta={body} right="none" />)}
    </CardRows>
  </Screen>;
}
const styles = StyleSheet.create({
  title: { paddingHorizontal: S.gutter, paddingTop: S.header, gap: S.xs },
  ring: { alignItems: 'center', paddingTop: S.cardPad + S.xxs },
  rules: { marginHorizontal: S.gutter, marginTop: S.actionTop, marginBottom: S.actionTop },
});
