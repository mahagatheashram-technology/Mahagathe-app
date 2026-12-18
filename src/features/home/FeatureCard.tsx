import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Button, FeatureBlock, FlowText, LampRing, MoreLink, T } from '@/components/ui/v17';
import type { HomeLamps } from '@/data';
import { href, routes } from '@/features/nav';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Area, v17Size as Z, v17Space as S } from '@/theme/tokens';

/** The red feature block: today's practice. Three states: lamp N, today done, first practice. */
export function FeatureCard({ lamps, loading = false }: { lamps: HomeLamps; loading?: boolean }) {
  const router = useRouter(); const { colors } = useTheme();
  if (loading) return <FeatureBlock style={[styles.block, { height: v17Area.loadingFeature, opacity: v17Area.dimOpacity }]}><View /></FeatureBlock>;
  const begin = (label: string) => <Button label={label} onFeature icon="play" style={{ marginTop: S.xs }} onPress={() => router.push(href(routes.checklist))} />;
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
      <FlowText parts={['Dedicate time to understanding yourself and being present to existence. About', { slot: 'N' }, 'min.']} /></View>
    {begin('Begin your first practice')}
  </FeatureBlock>;
  return <FeatureBlock style={styles.block}>
    <View style={styles.row}>
      <LampRing lit={lamps.lit} size={v17Area.homeRing} onFeature caption="" place="home" />
      <View style={styles.copy}>
        <T variant="section">Light lamp {lamps.lit + 1}</T>
        <FlowText parts={[`${lamps.practiceTitle} · about`, { slot: 'N' }, 'min']} />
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
