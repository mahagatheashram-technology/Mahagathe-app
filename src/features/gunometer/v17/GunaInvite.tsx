import { useRouter } from 'expo-router';
import { useWindowDimensions, View, StyleSheet } from 'react-native';

import { GunaRope } from './GunaRope';
import { gunaNotNow, gunaOfferIntro, gunaOfferTitle, gunaSignInCta, gunaSignInLine } from './copy';
import { BottomActions, Button, CardRows, FocusHeader, ListRow, Screen, T } from '@/components/ui/v17';
import { deferGunometer, useSession } from '@/data';
import { v17Space as S, v17Wisdom as W } from '@/theme/tokens';

/** `/gunometer/intro`: the invitation. D8-G: guests are asked to sign in first and come back to the questions. */
export function GunaInvite() {
  const router = useRouter(); const { width } = useWindowDimensions();
  const { canUsePersonalFeatures: signedIn } = useSession();
  const home = () => { deferGunometer(); router.replace('/(tabs)'); };
  return <Screen place="wisdom" footer={<BottomActions>
    {signedIn ? <Button label="Begin" onPress={() => router.push('/gunometer/quiz')} />
      : <Button label={gunaSignInCta} onPress={() => router.push({ pathname: '/sign-in', params: { then: '/gunometer/quiz' } })} />}
    <Button kind="tertiary" label={signedIn ? 'Not now, go to Home' : gunaNotNow} onPress={home} />
  </BottomActions>}>
    <FocusHeader onBack={() => router.canGoBack() ? router.back() : home()} />
    <View style={styles.head}>
      <T variant="devanagari" style={styles.mark}>गुण</T>
      <T variant="title" style={styles.title}>{gunaOfferTitle}</T>
      <T variant="body" style={styles.body}>{gunaOfferIntro}</T>
      {signedIn ? null : <T variant="item" style={styles.body}>{gunaSignInLine}</T>}
    </View>
    <View style={styles.rope}><GunaRope percents={{ sattva: 34, rajas: 34, tamas: 32 }} width={width - 2 * W.textPad} /></View>
    <View style={styles.rows}><CardRows>
      <ListRow icon="sun" title="What you get" meta="A short, plain picture of how you tend to work, rest and decide." right="none" />
      <ListRow icon="shieldCheck" title="Private" meta="Only you see your result." right="none" />
      <ListRow icon="clock" title="About five minutes" meta="You can stop and come back." right="none" />
    </CardRows></View>
  </Screen>;
}
const styles = StyleSheet.create({
  head: { paddingHorizontal: W.textPad, paddingTop: S.actionTop }, mark: { fontSize: W.devanagariHero, lineHeight: W.devanagariHero * 1.1 },
  title: { marginTop: S.lg }, body: { marginTop: S.md }, rope: { paddingHorizontal: W.textPad, paddingTop: S.input },
  rows: { paddingHorizontal: S.gutter, paddingTop: S.input },
});
