import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { useDailyReminder, usePracticeCount, useTodayPractice } from '@/data';
import { formatReminder } from '@/features/sadhana/format';
import {
  Button, CardRows, ListRow, LampRing, LockDot, MoreLink, NumDot, Screen, SectionTitle,
  Skeleton, SlotText, T, TabHeader,
} from '@/components/ui/v17';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Size as Z, v17Space as S } from '@/theme/tokens';
import { BEGIN_PRACTICE, DHYANBHAARI_CTA, DHYANBHAARI_ELIGIBLE, DHYANBHAARI_LOCKED, MANDALA_COMMITMENT } from './copy';

/** Practice tab: lamps, begin, the path of practice, the daily reminder. */
export function PracticeScreen() {
  const router = useRouter();
  const { place } = useTheme();
  const count = usePracticeCount();
  const reminder = useDailyReminder();
  const practice = useTodayPractice();
  const first = count?.lit === 0;
  const eligible = !!count && count.lit >= count.total;
  const accent = place('practice').accent;
  return <Screen place="practice">
    <TabHeader title="Practice" />
    <View style={styles.hero}>
      {count === undefined ? <Skeleton width={Z.lampRing} height={Z.lampRing} />
        : <LampRing lit={count.lit} size={200} place="practice" />}
      {count && !first ? <MoreLink color={accent} onPress={() => router.push('/mandala')} style={styles.centre}>See your Mandala</MoreLink> : null}
      {count ? <T variant="body" tone="meta" style={[styles.copy, { marginTop: first ? S.row : 0 }]}>{MANDALA_COMMITMENT}</T> : null}
      <Button icon="play" label={BEGIN_PRACTICE} disabled={count === undefined} onPress={() => router.push('/practice/checklist')} />
    </View>
    <SectionTitle>The path of practice</SectionTitle>
    <CardRows style={styles.card}>
      <View style={styles.step}>
        <NumDot place="practice">1</NumDot>
        <View style={styles.stepCopy}>
          <T variant="item">{practice?.title ?? ''}</T>
          {practice ? <T variant="caption" tone="meta">{practice.subtitle}</T> : null}
          {practice ? <T variant="meta">{practice.description}</T> : null}
          <SlotText variant="meta" parts={['About', { slot: 'N' }, 'min.']} />
          {first ? null : <T variant="caption" color={accent} style={styles.practising}>You’re practising this</T>}
        </View>
      </View>
      <View style={styles.step}>
        {eligible ? <NumDot place="practice">2</NumDot> : <LockDot tint={accent} />}
        <View style={styles.stepCopy}>
          <T variant="item">Dhyanbhaari</T>
          <T variant="meta">{eligible ? DHYANBHAARI_ELIGIBLE : DHYANBHAARI_LOCKED}</T>
          <Button kind="secondary" size="small" label={DHYANBHAARI_CTA} onPress={() => router.push('/programme/dhyanodaya')} style={styles.classes} />
        </View>
      </View>
    </CardRows>
    <CardRows style={styles.reminder}>
      <ListRow icon="bell" tint={accent} title="Daily reminder" meta={reminder === undefined ? undefined : reminder.time ? `${formatReminder(reminder.time)} · change in Profile` : 'Off · set it in Profile'}
        accessibilityLabel={reminder?.time ? `Daily reminder, ${formatReminder(reminder.time)}. Change in Profile` : 'Daily reminder, off. Set it in Profile'} onPress={() => router.push('/profile')} />
    </CardRows>
  </Screen>;
}
const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingHorizontal: S.gutter, paddingTop: S.row },
  centre: { alignSelf: 'center' },
  copy: { textAlign: 'center', marginHorizontal: S.row, marginBottom: S.header },
  card: { marginHorizontal: S.gutter },
  step: { flexDirection: 'row', gap: S.row + S.xxs, padding: S.cardPad },
  stepCopy: { flex: 1, minWidth: 0, gap: S.xxs },
  practising: { fontFamily: fonts.uiSemibold, marginTop: S.xs },
  classes: { marginTop: S.lg },
  reminder: { marginHorizontal: S.gutter, marginTop: S.cardGap, marginBottom: S.actionTop + S.xs },
});
