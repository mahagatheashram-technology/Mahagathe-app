import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Button, FeatureBlock, LampRing, MoreLink, T } from '@/components/ui/v17';
import type { HomeLamps } from '@/data';
import { href, routes } from '@/features/nav';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Area, v17Size as Z, v17Space as S } from '@/theme/tokens';
import { ACCESS_LINE, REGISTER_FOR, SIGN_IN_TO_BEGIN, SITTING_MINUTES } from '@/features/practice/copy';

/** The red feature block: today's practice. Three states: lamp N, today done, first practice. */
export function FeatureCard({ lamps, loading = false }: { lamps: HomeLamps; loading?: boolean }) {
  const router = useRouter(); const { colors } = useTheme();
  if (loading) return <FeatureBlock style={[styles.block, { height: v17Area.loadingFeature, opacity: v17Area.dimOpacity }]}><View /></FeatureBlock>;
  const begin = (label: string) => <Button label={label} onFeature icon="play" style={{ marginTop: S.xs }} onPress={() => router.push(href(routes.checklist))} />;
  // ACC-01 / ACC-03 / ACC-04: Explorers read about the practice, see no lamps, and sign in to begin.
  if (lamps.guest) return <FeatureBlock style={styles.block}>
    <View><T variant="meta">Your daily practice</T><T variant="section">{lamps.practiceTitle}</T>
      <T variant="meta">Dedicate time to understanding yourself and being present to existence. About {SITTING_MINUTES} min.</T></View>
    <Button label={SIGN_IN_TO_BEGIN} onFeature style={{ marginTop: S.xs }} onPress={() => router.push({ pathname: '/sign-in', params: { then: '/(tabs)/practice', reason: 'practice' } })} />
  </FeatureBlock>;
  // R2-HOM-02: until Mahagathe approves Samatha access, Home shows the same registration state as Practice.
  if (lamps.access === 'loading') return <FeatureBlock style={[styles.block, { height: v17Area.loadingFeature, opacity: v17Area.dimOpacity }]}><View /></FeatureBlock>;
  if (lamps.access === 'none') return <FeatureBlock style={styles.block}>
    <View><T variant="meta">Your daily practice</T><T variant="section">{lamps.practiceTitle}</T>
      <T variant="meta">Samatha Meditation begins with an introductory session with the Mahagathe team.</T></View>
    <Button label={REGISTER_FOR.samatha} onFeature style={{ marginTop: S.xs }} onPress={() => router.push({ pathname: '/practice/register', params: { practice: 'samatha' } })} />
  </FeatureBlock>;
  if (lamps.access === 'registered' || lamps.access === 'attendancePending' || lamps.access === 'awaitingApproval') return <FeatureBlock style={styles.block}>
    <View><T variant="meta">Your daily practice</T><T variant="section">{lamps.practiceTitle}</T>
      <T variant="meta">{ACCESS_LINE[lamps.access]}</T></View>
    <MoreLink onPress={() => router.push('/(tabs)/practice')}>See your practice</MoreLink>
  </FeatureBlock>;
  if (lamps.todayDone) return <FeatureBlock style={styles.block}>
    <View style={styles.row}>
      <LampRing lit={lamps.lit} size={v17Area.homeRing} onFeature caption="" place="home" />
      <View style={styles.copy}>
        <View style={styles.done}><Icon name="check" size={Z.smallIcon} color={colors.onFeature} strokeWidth={2.4} /><T variant="meta" color={colors.onFeature} style={{ fontFamily: fonts.uiSemibold }}>Today’s practice done</T></View>
        <T variant="section">{lamps.lit} of {Z.lamp.total} lamps lit</T>
        <T variant="meta">Practise again if you like. Lamp {lamps.lit + 1} lights tomorrow.</T>
      </View>
    </View>
    <MoreLink onPress={() => router.push('/mandala')}>See your Mandala</MoreLink>
  </FeatureBlock>;
  if (lamps.firstDay) return <FeatureBlock style={styles.block}>
    <View><T variant="meta">Your first practice</T><T variant="section">{lamps.practiceTitle}</T>
      <T variant="meta">Dedicate time to understanding yourself and being present to existence. About {SITTING_MINUTES} min.</T></View>
    {begin('Begin your first practice')}
  </FeatureBlock>;
  return <FeatureBlock style={styles.block}>
    <View style={styles.row}>
      <LampRing lit={lamps.lit} size={v17Area.homeRing} onFeature caption="" place="home" />
      <View style={styles.copy}>
        <T variant="section">Light lamp {lamps.lit + 1}</T>
        <T variant="meta">{lamps.practiceTitle} · about {SITTING_MINUTES} min</T>
      </View>
    </View>
    {begin('Begin today’s practice')}
  </FeatureBlock>;
}
const styles = StyleSheet.create({
  block: { marginHorizontal: S.gutter, marginTop: S.header },
  row: { flexDirection: 'row', alignItems: 'center', gap: S.header },
  copy: { flex: 1, minWidth: 0 }, done: { flexDirection: 'row', alignItems: 'center', gap: S.sm },
});
