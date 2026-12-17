import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Gutter, QuoteCard, QuoteRow, semibold, serifMedium, useWisdomBack } from './parts';
import { Portrait } from '@/components/ui/Portrait';
import { Button, Card, CircleButton, DetailHeader, Screen, SectionTitle, T } from '@/components/ui/v17';
import { THEME_LABELS, dayLabel, toggleSaved, useIsSaved, useRecentVakyams, useSession, useTodayVakyam, useVakyam, useVakyamDocument } from '@/data';
import { useShareVakyam } from './useShareVakyam';
import { v17Size as Z, v17Space as S, v17Wisdom as W } from '@/theme/tokens';

/**
 * `/vakyam/[id]`: one of Mahamuni's words and what it means.
 * Release 1 (D01): no Mananam practice or timer. Round 2: the full original document follows (R2-GV-01), and Share
 * sends a card in the riddle card's pattern (R2-GV-02).
 */
export function VakyamScreen({ vakyamId }: { vakyamId: string }) {
  const router = useRouter(); const back = useWisdomBack();
  const vakyam = useVakyam(vakyamId); const today = useTodayVakyam(); const more = useRecentVakyams(vakyamId, 1);
  const saved = useIsSaved('vakyam', vakyamId); const { canUsePersonalFeatures: member } = useSession();
  const doc = useVakyamDocument(vakyamId);
  const { share, host } = useShareVakyam(vakyam ? { text: vakyam.text, attribution: vakyam.attribution } : vakyam);
  // D03: saving is for signed-in readers (Saved itself is hidden from Explorers).
  const header = <DetailHeader backLabel="Wisdom" onBack={back} right={vakyam && member ? <CircleButton icon={saved ? 'savef' : 'save'} accessibilityLabel={saved ? 'Remove from saved' : 'Save Vākyam'} selected={saved} onPress={() => toggleSaved('vakyam', vakyam.id)} /> : undefined} />;
  if (!vakyam) return <Screen place="wisdom">{header}<T variant="body" style={styles.pad}>{vakyam === undefined ? 'Loading…' : 'This Vākyam is not available yet.'}</T></Screen>;
  const theme = THEME_LABELS[vakyam.theme];
  return <Screen place="wisdom">
    {header}
    <View style={styles.head}>
      <T variant="meta" style={semibold}>{today?.id === vakyam.id ? `Venerable Mahamuni’s Words for Today · ${theme}` : `${theme} · ${dayLabel(vakyam.date)}`}</T>
      <T variant="display" style={[serifMedium, styles.quote]}>“{vakyam.text}”</T>
      <View style={styles.by}><Portrait size={Z.lead} /><T variant="meta" style={styles.byText}>{vakyam.verbatim ? vakyam.attribution : `Paraphrase of the teaching of ${vakyam.attribution}`}</T></View>
    </View>
    <Gutter top={S.gutter}><Card>
      <T variant="section">In simple words</T>
      <T variant="body" style={styles.meaning}>{vakyam.meaning}</T>
      <Button kind="tertiary" size="small" icon="share" label="Share" onPress={() => { void share(); }} style={styles.share} />
    </Card></Gutter>
    {/* R2-GV-01: the whole original teaching, as written, with its date. */}
    {doc ? <View style={styles.doc}>
      <SectionTitle>The full teaching</SectionTitle>
      <View style={styles.docBody}>
        <T variant="meta">{doc.date} · Mantramulam Gururvakyam</T>
        <T variant="section" style={styles.saying}>{doc.saying}</T>
        <T variant="meta" style={semibold}>Samatha</T>
        {doc.paragraphs.map((p, i) => <T key={i} variant="reading">{p}</T>)}
        {doc.signOff.map(line => <T key={line} variant="item" style={styles.signOff}>{line}</T>)}
      </View>
    </View> : null}
    {more.length ? <><SectionTitle>More from Venerable Mahamuni</SectionTitle><Gutter><QuoteCard>
      {more.map(({ vakyam: v }, i) => <QuoteRow key={v.id} first={!i} quote={`“${v.text}”`} meta={`${THEME_LABELS[v.theme]}, ${dayLabel(v.date)}`} onPress={() => router.replace(`/vakyam/${v.id}`)} />)}
    </QuoteCard></Gutter></> : null}
    <View style={{ height: S.actionBottom }} />
    {host}
  </Screen>;
}
const styles = StyleSheet.create({
  pad: { padding: S.gutter }, head: { paddingHorizontal: W.textPad, paddingTop: S.gutter },
  quote: { marginTop: S.md }, by: { flexDirection: 'row', alignItems: 'center', gap: S.lg, marginTop: S.input }, byText: { fontSize: Z.smallText },
  doc: { marginTop: S.sm }, docBody: { paddingHorizontal: W.textPad, gap: S.header }, saying: { marginTop: -S.sm },
  signOff: { textAlign: 'center' },
  meaning: { marginTop: S.sm }, share: { paddingHorizontal: 0, alignSelf: 'flex-start', marginTop: S.sm },
});
