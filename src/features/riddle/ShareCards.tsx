import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Ellipse, RadialGradient, Stop } from 'react-native-svg';

import { Portrait } from '@/components/ui/Portrait';
import { Emblem, T, Wordmark } from '@/components/ui/v17';
import type { Riddle } from '@/data';
import { LightSurface, useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Area, v17Radii as R, v17Size as Z, v17Space as S } from '@/theme/tokens';
import { ChoiceGrid } from './ChoiceGrid';

const sh = v17Area.share;
/** The shared 9:16 frame (halo, emblem, wordmark, link footer); the riddle and Vākyam cards fill it. */
export function Frame({ children }: { children: React.ReactNode }) {
  const { colors, place } = useTheme(); const rgb = place('home').rgb;
  return <View collapsable={false} style={[styles.card, { backgroundColor: colors.ground }]}>
    {/* Explicit size: "100%" left the halo clipped to a box on iOS captures. */}
    <Svg style={StyleSheet.absoluteFill} width={sh.width} height={sh.height}>
      <Defs><RadialGradient id="shareHalo" cx="50%" cy="50%" r="50%">
        <Stop offset={0} stopColor={`rgb(${rgb})`} stopOpacity={sh.haloAlpha} /><Stop offset={sh.haloEnd} stopColor={`rgb(${rgb})`} stopOpacity={0} />
      </RadialGradient></Defs>
      <Ellipse cx={sh.width / 2} cy={sh.haloTop} rx={sh.haloRx} ry={sh.haloRy} fill="url(#shareHalo)" />
    </Svg>
    <View style={styles.inner}>
      <View style={styles.brand}><Emblem size={Z.tabEmblem} /><View style={{ marginTop: S.xxs }}><Wordmark /></View></View>
      {/* The words sit in the middle of the space, so short riddles do not leave a gap above the footer. */}
      <View style={styles.body}>{children}</View>
      {/* No QR or link until there is a real store or web link to point at. */}
      <View style={[styles.footer, { borderTopColor: colors.hairline }]}>
        <T variant="meta">Free in the Mahagathe app</T>
      </View>
    </View>
  </View>;
}
/** 9:16 image for "Challenge a friend". Light in both modes. */
export function ShareQuestionCard({ riddle }: { riddle: Riddle }) { return <LightSurface><QuestionBody riddle={riddle} /></LightSurface>; }
function QuestionBody({ riddle }: { riddle: Riddle }) {
  const { colors } = useTheme();
  return <Frame>
    <T variant="eyebrow" style={{ marginTop: sh.eyebrowTop }}>A riddle from the Mahābhārata</T>
    {riddle.yaksha !== false ? <T variant="meta" style={{ marginTop: S.sm }}>A Yakṣa asked Prince Yudhiṣṭhira:</T> : null}
    <T variant="display" style={{ marginTop: S.sm }}>{riddle.question}</T>
    <ChoiceGrid choices={riddle.choices.map(c => ({ value: c, label: c }))} columns={2} style={{ marginTop: S.input }} optionStyle={{ minHeight: sh.option }} />
    <T variant="section" color={colors.title} style={{ marginTop: S.input, fontSize: sh.ask, lineHeight: sh.ask * 1.25 }}>Can you answer this?</T>
  </Frame>;
}
/** 9:16 image for "Share the answer". Light in both modes. */
export function ShareAnswerCard({ riddle }: { riddle: Riddle }) { return <LightSurface><AnswerBody riddle={riddle} /></LightSurface>; }
function AnswerBody({ riddle }: { riddle: Riddle }) {
  const { colors } = useTheme();
  return <Frame>
    <T variant="eyebrow" style={{ marginTop: sh.eyebrowTop }}>{riddle.yaksha !== false ? 'The Yakṣa asked' : 'The question'}</T>
    <T variant="display" style={{ marginTop: S.sm }}>{riddle.question}</T>
    <T variant="eyebrow" style={{ marginTop: sh.eyebrowTop }}>{riddle.yaksha !== false ? 'Yudhiṣṭhira answered' : 'The answer'}</T>
    <T variant="display" color={colors.terracotta} style={{ marginTop: S.xs, fontFamily: fonts.serifSemibold, fontSize: sh.answer, lineHeight: sh.answer }}>{riddle.answer}.</T>
    {riddle.sanskrit ? <T variant="body" accessibilityLanguage="sa" style={{ marginTop: S.gutter, fontFamily: fonts.serif }}>{riddle.sanskrit}</T> : null}
    {riddle.meaning ? <T variant="quoteSmall" style={{ marginTop: riddle.sanskrit ? S.sm : S.gutter }}>{riddle.meaning}</T> : null}
    <T variant="caption" style={{ marginTop: S.lg }}>{riddle.source}</T>
  </Frame>;
}
/**
 * R2-GV-02: 9:16 image for sharing a Guru Vākyam, in the riddle card's pattern: the original Vākyam in full,
 * attributed to the Venerable Mahamuni, with Mahagathe branding. Long sayings step down a size instead of clipping.
 */
export function ShareVakyamCard({ text, attribution }: { text: string; attribution: string }) { return <LightSurface><VakyamBody text={text} attribution={attribution} /></LightSurface>; }
function VakyamBody({ text, attribution }: { text: string; attribution: string }) {
  const long = text.length > 110;
  return <Frame>
    <T variant="eyebrow" style={{ marginTop: sh.eyebrowTop }}>Venerable Mahamuni’s Words</T>
    <T variant={long ? 'title' : 'display'} style={{ marginTop: S.sm }}>“{text}”</T>
    <View style={styles.by}><Portrait size={Z.lead} /><T variant="meta" style={{ flex: 1 }}>{attribution}</T></View>
  </Frame>;
}
const styles = StyleSheet.create({
  by: { flexDirection: 'row', alignItems: 'center', gap: S.lg, marginTop: S.input },
  card: { width: sh.width, height: sh.height, borderRadius: R.sheet, overflow: 'hidden', paddingTop: sh.padTop, paddingHorizontal: sh.padX, paddingBottom: sh.padBottom },
  inner: { flex: 1 }, brand: { flexDirection: 'row', alignItems: 'center', gap: S.md },
  body: { flex: 1, justifyContent: 'center', paddingBottom: sh.eyebrowTop },
  footer: { paddingTop: S.input, borderTopWidth: Z.border },
});
