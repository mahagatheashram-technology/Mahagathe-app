import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { usePracticeCount, useReminderOffer } from '@/data';
import { formatReminder } from '@/features/sadhana/format';
import { BottomActions, Button, Card, FocusHeader, LampRing, Screen, T } from '@/components/ui/v17';
import { Icon } from '@/components/ui/Icon';
import { v17Hall, v17Size as Z, v17Space as S } from '@/theme/tokens';
import { countWord } from './copy';

/** After a practice: the first lamp offers a daily reminder; lamp 2 onward is the quiet returning variant. */
export default function AfterPracticeScreen() {
  const router = useRouter();
  const count = usePracticeCount();
  const offer = useReminderOffer();
  const [saved, setSaved] = useState(false);
  if (count === undefined) return <Screen mode="hall" scroll={false}>{null}</Screen>;
  if (count.lit === 0) return <Redirect href="/practice" />;
  const first = count.lit === 1;
  const asking = first && offer.pending && offer.answer === 'none';
  const home = () => router.dismissTo('/');
  const time = formatReminder(offer.time);
  return <Screen mode="hall" footer={<BottomActions>
    {asking ? <Button kind="tertiary" label="Back to Home" onPress={home} /> : <>
      <Button onFeature label="Back to Home" onPress={home} />
      <Button kind="tertiary" label="See your Mandala" onPress={() => router.replace('/mandala')} />
    </>}
  </BottomActions>}>
    <FocusHeader left="none" />
    <View style={styles.top}>
      <LampRing hall lit={count.lit} fresh={count.lit - 1} size={Z.player.afterRing} />
      <T variant="title" style={styles.title}>{first ? 'Your first lamp is lit' : `Lamp ${count.lit} is lit`}</T>
      <T variant="body" tone="meta" style={styles.text}>
        {first ? 'That is today’s practice done. Come back tomorrow for the next.'
          : count.lit >= count.total ? 'That is today’s practice done. All forty lamps are lit.'
          : `That is today’s practice done. ${countWord(count.total - count.lit)} to go, at your own pace.`}
      </T>
    </View>
    {first && offer.answer !== 'none' ? <Card style={styles.card}>
      <T variant="item" accessibilityLiveRegion="polite">{offer.answer === 'yes' ? `Reminder saved for ${time}.` : 'No reminder. You can set one any time in Profile.'}</T>
    </Card> : null}
    {asking ? <Card style={styles.card}>
      <View style={styles.ask}>
        <Icon name="bell" size={Z.icon} color={v17Hall.title} />
        <View style={{ flex: 1 }}>
          <T variant="item">Shall we remind you tomorrow at this time?</T>
          <T variant="meta">{`One gentle reminder a day, at ${time}. Change or stop it in Profile.`}</T>
        </View>
      </View>
      <View style={styles.answers}>
        <Button onFeature label="Yes, remind me" disabled={saved} onPress={() => { setSaved(true); void offer.accept(); }} />
        <Button kind="tertiary" label="Not now" disabled={saved} onPress={offer.decline} />
      </View>
    </Card> : null}
  </Screen>;
}
const styles = StyleSheet.create({
  top: { alignItems: 'center', paddingTop: S.actionTop, paddingHorizontal: S.gutter + S.md },
  title: { textAlign: 'center', marginTop: S.cardPad + S.xxs },
  text: { textAlign: 'center', marginTop: S.sm },
  card: { marginHorizontal: S.gutter, marginTop: S.actionTop },
  ask: { flexDirection: 'row', gap: S.cardGap },
  answers: { marginTop: S.input, gap: S.sm },
});
