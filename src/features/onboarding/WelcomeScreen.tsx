import { useRouter } from 'expo-router';
import { Alert, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { BottomActions, Button, Emblem, LampRing, MoreLink, Screen, T, Wordmark } from '@/components/ui/v17';
import { useOnboarding } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Area, v17Size as Z, v17Space as S } from '@/theme/tokens';

/** First launch only. The 40 outlined lamps wait for the first one to be lit. */
export default function WelcomeScreen() {
  const router = useRouter(); const { colors } = useTheme(); const onboarding = useOnboarding();
  return <Screen place="home" scroll={false} footer={<BottomActions>
    <Button label="Start" onPress={() => { onboarding?.setSeen(true); router.push('/onboarding/riddle'); }} />
    <Button label="I have an account" kind="tertiary" onPress={() => { onboarding?.setSeen(true); router.push('/sign-in'); }} />
  </BottomActions>}>
    <View style={styles.top}>
      <Pressable accessibilityRole="button" accessibilityLabel="Language: English. Change language" style={styles.language}
        onPress={() => Alert.alert('Languages', 'Hindi and Telugu are coming soon. English is available now.')}>
        <Icon name="globe" size={Z.smallIcon} color={colors.meta} strokeWidth={1.8} /><T variant="item" color={colors.meta} style={{ fontSize: Z.smallText }}>English</T>
        <Icon name="chevronDown" size={Z.smallIcon} color={colors.meta} strokeWidth={1.8} />
      </Pressable>
    </View>
    <View style={styles.centre}>
      <View style={styles.ring}>
        <View style={StyleSheet.absoluteFill}><LampRing lit={0} size={v17Area.welcomeRing} place="home" count={false} /></View>
        <Emblem size={v17Area.welcomeEmblem} />
      </View>
      <View style={{ marginTop: S.sectionTop - S.xs }}><Wordmark height={v17Area.welcomeWordmark} /></View>
      <T variant="lead" style={styles.lead}>Daily practice, the great stories and a word from a living teacher.</T>
      {/* R2-HOM-06 / R2-ABT-01: About Mahagathe and Our Lineage before sign-in. */}
      <View style={styles.links}>
        <MoreLink onPress={() => router.push('/about')}>About Mahagathe</MoreLink>
        <MoreLink onPress={() => router.push('/lineage')}>Our Lineage</MoreLink>
      </View>
    </View>
  </Screen>;
}
const styles = StyleSheet.create({
  top: { alignItems: 'flex-end', paddingHorizontal: S.header },
  language: { minHeight: Z.touch, flexDirection: 'row', alignItems: 'center', gap: S.sm, paddingHorizontal: S.xs },
  centre: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: S.gutter + S.md },
  ring: { width: v17Area.welcomeRing, height: v17Area.welcomeRing, alignItems: 'center', justifyContent: 'center' },
  links: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: S.header },
  lead: { marginTop: S.input, maxWidth: v17Area.welcomeLead, textAlign: 'center' },
});
