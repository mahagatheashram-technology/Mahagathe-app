import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Share, StyleSheet, View } from 'react-native';

import { Gutter, QuoteCard, QuoteRow, asHref, semibold, serifMedium, useWisdomBack } from './parts';
import { MANANAM_GUIDANCE, MANANAM_LAMP_NOTE, mananamLabel } from './MananamScreen';
import { Portrait } from '@/components/ui/Portrait';
import { BottomActions, Button, Card, CircleButton, DetailHeader, Option, Screen, SectionTitle, Sheet, T } from '@/components/ui/v17';
import { THEME_LABELS, dayLabel, toggleSaved, useIsSaved, useRecentVakyams, useReportContent, useSession, useTodayVakyam, useVakyam } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Size as Z, v17Space as S, v17Wisdom as W } from '@/theme/tokens';

const REASONS = ['The source is wrong', 'The words are not what was said', 'The meaning in simple words is wrong', 'Something else'];

/** `/vakyam/[id]`: one of Mahamuni's words, its plain meaning, and the way into practice. */
export function VakyamScreen({ vakyamId }: { vakyamId: string }) {
  const router = useRouter(); const back = useWisdomBack(); const { colors } = useTheme();
  const vakyam = useVakyam(vakyamId); const today = useTodayVakyam(); const more = useRecentVakyams(vakyamId, 1);
  const saved = useIsSaved('vakyam', vakyamId); const [sheet, setSheet] = useState<null | 'source' | 'report' | 'sent'>(null);
  const header = <DetailHeader backLabel="Wisdom" onBack={back} right={vakyam ? <CircleButton icon={saved ? 'savef' : 'save'} accessibilityLabel={saved ? 'Remove from saved' : 'Save Vākyam'} selected={saved} onPress={() => toggleSaved('vakyam', vakyam.id)} /> : undefined} />;
  if (!vakyam) return <Screen place="wisdom">{header}<T variant="body" style={styles.pad}>{vakyam === undefined ? 'Loading…' : 'This Vākyam is not available yet.'}</T></Screen>;
  const share = async () => { try { await Share.share({ message: `“${vakyam.text}”${vakyam.attribution ? `\n— ${vakyam.attribution}` : ''}\n\nShared from the Mahagathe app` }); } catch { /* Share dismissed or unavailable. */ } };
  const theme = THEME_LABELS[vakyam.theme];
  // D7 (confirmed): Mananam does not light a Mandala lamp. Copy S37.06 replaces the old "lights your lamp" claim.
  return <Screen place="wisdom" footer={<BottomActions note={<T variant="meta" style={styles.noteText}>{MANANAM_LAMP_NOTE}</T>}>
      <Button icon="play" onPress={() => router.push(asHref(`/mananam/${vakyam.id}`))} label={mananamLabel(vakyam.practiceMinutes)} />
    </BottomActions>}>
    {header}
    <View style={styles.head}>
      <T variant="meta" style={semibold}>{today?.id === vakyam.id ? `Mahamuni’s word for today · ${theme}` : `${theme} · ${dayLabel(vakyam.date)}`}</T>
      <T variant="display" style={[serifMedium, styles.quote]}>“{vakyam.text}”</T>
      <View style={styles.by}><Portrait size={Z.lead} /><T variant="meta" style={styles.byText}>{vakyam.verbatim ? vakyam.attribution : `Paraphrase of the teaching of ${vakyam.attribution}`}</T></View>
    </View>
    <Gutter top={S.gutter}><Card>
      <T variant="section">In simple words</T>
      <T variant="body" style={styles.meaning}>{vakyam.meaning}</T>
      <T variant="section" style={styles.mananam}>Mananam</T>
      <T variant="body" tone="meta" style={styles.meaning}>{MANANAM_GUIDANCE}</T>
      <View style={styles.links}>
        <Button kind="tertiary" size="small" icon="share" label="Share" onPress={share} style={styles.share} />
        <Pressable accessibilityRole="button" accessibilityLabel="Source and report" onPress={() => setSheet('source')} style={styles.source}><T variant="item" color={colors.meta} style={{ fontSize: Z.smallText }}>Source and report</T></Pressable>
      </View>
    </Card></Gutter>
    {more.length ? <><SectionTitle>More from Mahamuni</SectionTitle><Gutter><QuoteCard>
      {more.map(({ vakyam: v }, i) => <QuoteRow key={v.id} first={!i} quote={`“${v.text}”`} meta={`${THEME_LABELS[v.theme]}, ${dayLabel(v.date)}`} onPress={() => router.replace(`/vakyam/${v.id}`)} />)}
    </QuoteCard></Gutter></> : null}
    <View style={{ flexGrow: 1 }} />
    <SourceSheet visible={sheet !== null} step={sheet} setStep={setSheet} title={vakyam.source.title} detail={vakyam.source.detail} contentId={vakyam.id} />
  </Screen>;
}
function SourceSheet({ visible, step, setStep, title, detail, contentId }: { visible: boolean; step: null | 'source' | 'report' | 'sent'; setStep: (s: null | 'source' | 'report' | 'sent') => void; title: string; detail: string; contentId: string }) {
  const router = useRouter(); const session = useSession(); const report = useReportContent(); const { colors } = useTheme();
  const [reason, setReason] = useState<string | null>(null); const [busy, setBusy] = useState(false); const [error, setError] = useState<string | null>(null);
  const close = () => { setStep(null); setReason(null); setError(null); };
  const send = async () => {
    if (!reason) { setError('Please choose what looks wrong.'); return; }
    setBusy(true); setError(null);
    try { await report({ contentId, reason }); setStep('sent'); } catch { setError('We could not send your report. Please try again.'); } finally { setBusy(false); }
  };
  return <Sheet visible={visible} onClose={close} title={step === 'sent' ? 'Thank you' : step === 'report' ? 'Report a wrong source or text' : 'Source and report'} scrollable>
    {step === 'report' ? <>
      {REASONS.map(r => <Option key={r} label={r} selected={reason === r} onPress={() => { setReason(r); setError(null); }} />)}
      {error ? <T variant="meta" accessibilityRole="alert" color={colors.redText}>{error}</T> : null}
      <Button label={busy ? 'Sending…' : 'Send report'} disabled={busy} onPress={send} />
      <Button kind="tertiary" label="Cancel" onPress={() => setStep('source')} />
    </> : step === 'sent' ? <>
      <T variant="body">We have sent this to the content authority. If something is wrong, it will be corrected or removed.</T>
      <Button label="Done" onPress={close} />
    </> : <>
      <T variant="item">{title}</T><T variant="meta">{detail}</T>
      <Button kind="secondary" label="Report a wrong source or text" onPress={() => { if (session.canUsePersonalFeatures) setStep('report'); else { close(); router.push('/sign-in'); } }} />
      <Button kind="tertiary" label="Close" onPress={close} />
    </>}
  </Sheet>;
}
const styles = StyleSheet.create({
  pad: { padding: S.gutter }, head: { paddingHorizontal: W.textPad, paddingTop: S.gutter },
  quote: { marginTop: S.md }, by: { flexDirection: 'row', alignItems: 'center', gap: S.lg, marginTop: S.input }, byText: { fontSize: Z.smallText },
  meaning: { marginTop: S.sm }, mananam: { marginTop: S.row }, links: { flexDirection: 'row', alignItems: 'center', gap: S.header, marginTop: S.sm }, share: { paddingHorizontal: 0 }, source: { minHeight: Z.touch, justifyContent: 'center' },
  noteText: { textAlign: 'center' },
});
