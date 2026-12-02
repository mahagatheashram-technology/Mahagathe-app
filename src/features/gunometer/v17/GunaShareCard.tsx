import { View, StyleSheet } from 'react-native';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';

import { GunaRope } from './GunaRope';
import { gunaMark, gunaShareLine, gunaTitle } from './copy';
import { Emblem, Slot, T, Wordmark } from '@/components/ui/v17';
import type { GunaResult } from '@/data';
import { ThemeLight, useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Guna, v17Radii as R, v17Size as Z, v17Space as S, v17Wisdom as W } from '@/theme/tokens';

/** The share image: 330 × 587, always light. Captured offscreen with view-shot. */
export function GunaShareCard({ result }: { result: Pick<GunaResult, 'dominant' | 'percents'> }) {
  return <ThemeLight><Card result={result} /></ThemeLight>;
}
function Card({ result }: { result: Pick<GunaResult, 'dominant' | 'percents'> }) {
  const { colors, place } = useTheme(); const wisdom = place('wisdom'); const strand = v17Guna.light[result.dominant];
  return <View collapsable={false} style={[styles.card, { backgroundColor: colors.ground }]}>
    <View pointerEvents="none" style={StyleSheet.absoluteFill}><Svg width="100%" height="100%">
      <Defs><RadialGradient id="shareHalo" cx="50%" cy="50%" r="50%"><Stop offset={0} stopColor={`rgb(${wisdom.rgb})`} stopOpacity={.14} /><Stop offset={.7} stopColor={`rgb(${wisdom.rgb})`} stopOpacity={0} /></RadialGradient></Defs>
      <Ellipse cx="50%" cy={W.shareHaloTop} rx={W.shareHaloW / 2} ry={W.shareHaloH / 2} fill="url(#shareHalo)" />
    </Svg></View>
    <View style={styles.brand}><Emblem /><Wordmark /></View>
    <T variant="eyebrow" style={styles.eyebrow}>My guna, from the Gunometer</T>
    <View style={styles.name}>
      <T variant="display" color={strand} style={{ fontSize: W.gunaShareDisplay, lineHeight: W.gunaShareDisplay * 1.05 }}>{gunaTitle(result.dominant)}</T>
      <T variant="devanagari" color={strand} style={{ fontSize: W.devanagariShare, lineHeight: W.devanagariShare, opacity: .8 }}>{gunaMark[result.dominant]}</T>
    </View>
    <View style={styles.rope}><GunaRope percents={result.percents} width={W.ropeShareWidth} height={W.ropeShareHeight} /></View>
    <T variant="quote" style={styles.line}>{gunaShareLine[result.dominant]}</T>
    <T variant="meta" style={styles.sub}>Sattva, rajas and tamas are woven through everyone. Which leads in you?</T>
    <View style={{ flexGrow: 1 }} />
    <View style={[styles.foot, { borderTopColor: colors.hairline }]}>
      <Slot label="QR" style={{ width: W.qr, height: W.qr, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 0 }} />
      <View style={{ flex: 1 }}>
        <View style={styles.link}><T variant="item" color={colors.actionRed} style={{ fontFamily: fonts.uiSemibold }}>Link:</T><Slot label="share link" /></View>
        <T variant="caption">Free in the Mahagathe app</T>
      </View>
    </View>
  </View>;
}
const styles = StyleSheet.create({
  card: { width: W.shareWidth, height: W.shareHeight, borderRadius: R.sheet, overflow: 'hidden', paddingTop: W.sharePadTop, paddingHorizontal: W.sharePadSide, paddingBottom: W.sharePadBottom },
  brand: { flexDirection: 'row', alignItems: 'center', gap: S.row }, eyebrow: { marginTop: S.sectionTop - S.xs - S.xxs * 3 },
  name: { flexDirection: 'row', alignItems: 'baseline', gap: S.lg, marginTop: S.sm }, rope: { marginTop: S.input, marginHorizontal: -S.sm },
  line: { marginTop: S.row }, sub: { marginTop: S.lg }, foot: { flexDirection: 'row', alignItems: 'center', gap: S.input, paddingTop: S.input, borderTopWidth: Z.border },
  link: { flexDirection: 'row', alignItems: 'center', gap: S.sm },
});
