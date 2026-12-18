import { useRouter } from 'expo-router';
import { Share, StyleSheet, View } from 'react-native';

import { Gutter, QuoteCard, QuoteRow, semibold, serifMedium, useWisdomBack } from './parts';
import { Portrait } from '@/components/ui/Portrait';
import { Button, Card, CircleButton, DetailHeader, Screen, SectionTitle, T } from '@/components/ui/v17';
import { THEME_LABELS, dayLabel, toggleSaved, useIsSaved, useRecentVakyams, useSession, useTodayVakyam, useVakyam } from '@/data';
import { v17Size as Z, v17Space as S, v17Wisdom as W } from '@/theme/tokens';

/**
 * `/vakyam/[id]`: one of Mahamuni's words and what it means.
 * Release 1 (D01): no Mananam practice or timer. GV-04: the source stays in the repository but is not shown here.
 */
export function VakyamScreen({ vakyamId }: { vakyamId: string }) {
  const router = useRouter(); const back = useWisdomBack();
  const vakyam = useVakyam(vakyamId); const today = useTodayVakyam(); const more = useRecentVakyams(vakyamId, 1);
  const saved = useIsSaved('vakyam', vakyamId); const { canUsePersonalFeatures: member } = useSession();
  // D03: saving is for signed-in readers (Saved itself is hidden from Explorers).
  const header = <DetailHeader backLabel="Wisdom" onBack={back} right={vakyam && member ? <CircleButton icon={saved ? 'savef' : 'save'} accessibilityLabel={saved ? 'Remove from saved' : 'Save Vākyam'} selected={saved} onPress={() => toggleSaved('vakyam', vakyam.id)} /> : undefined} />;
  if (!vakyam) return <Screen place="wisdom">{header}<T variant="body" style={styles.pad}>{vakyam === undefined ? 'Loading…' : 'This Vākyam is not available yet.'}</T></Screen>;
  const share = async () => { try { await Share.share({ message: `“${vakyam.text}”${vakyam.attribution ? `\n— ${vakyam.attribution}` : ''}\n\nShared from the Mahagathe app` }); } catch { /* Share dismissed or unavailable. */ } };
  const theme = THEME_LABELS[vakyam.theme];
  return <Screen place="wisdom">
    {header}
    <View style={styles.head}>
      <T variant="meta" style={semibold}>{today?.id === vakyam.id ? `Mahamuni’s word for today · ${theme}` : `${theme} · ${dayLabel(vakyam.date)}`}</T>
      <T variant="display" style={[serifMedium, styles.quote]}>“{vakyam.text}”</T>
      <View style={styles.by}><Portrait size={Z.lead} /><T variant="meta" style={styles.byText}>{vakyam.verbatim ? vakyam.attribution : `Paraphrase of the teaching of ${vakyam.attribution}`}</T></View>
    </View>
    <Gutter top={S.gutter}><Card>
      <T variant="section">In simple words</T>
      <T variant="body" style={styles.meaning}>{vakyam.meaning}</T>
      <Button kind="tertiary" size="small" icon="share" label="Share" onPress={share} style={styles.share} />
    </Card></Gutter>
    {more.length ? <><SectionTitle>More from Mahamuni</SectionTitle><Gutter><QuoteCard>
      {more.map(({ vakyam: v }, i) => <QuoteRow key={v.id} first={!i} quote={`“${v.text}”`} meta={`${THEME_LABELS[v.theme]}, ${dayLabel(v.date)}`} onPress={() => router.replace(`/vakyam/${v.id}`)} />)}
    </QuoteCard></Gutter></> : null}
    <View style={{ height: S.actionBottom }} />
  </Screen>;
}
const styles = StyleSheet.create({
  pad: { padding: S.gutter }, head: { paddingHorizontal: W.textPad, paddingTop: S.gutter },
  quote: { marginTop: S.md }, by: { flexDirection: 'row', alignItems: 'center', gap: S.lg, marginTop: S.input }, byText: { fontSize: Z.smallText },
  meaning: { marginTop: S.sm }, share: { paddingHorizontal: 0, alignSelf: 'flex-start', marginTop: S.sm },
});
