import { Redirect, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Button, Card, DetailHeader, Input, Screen, Slot, T, Tick } from '@/components/ui/v17';
import { useEnrolment, useProfile, useProgramme } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Radii as R, v17Sangha as G, v17Size as Z, v17Space as S } from '@/theme/tokens';
import { thisYear } from './format';
import { Field, Foot, SelectField, TitleBlock } from './parts';
import { useAccountGate } from './useAccountGate';

const relationships = ['Mother', 'Father', 'Legal guardian', 'Other'].map(label => ({ value: label, label }));

/** Enrol a child in two steps: about the child and the parent's consent, then how to reach the parent. */
export function EnrolScreen({ programmeId }: { programmeId: string }) {
  const router = useRouter();
  const { colors, place } = useTheme();
  const programme = useProgramme(programmeId);
  const profile = useProfile();
  const { draft, setDraft, enrol, enrolled } = useEnrolment(programmeId);
  const gate = useAccountGate();
  const [step, setStep] = useState<1 | 2>(1);
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (!draft.parentName && profile?.displayName) setDraft({ parentName: profile.displayName }); }, [draft.parentName, profile?.displayName, setDraft]);
  if (!programme || programme.kind !== 'enrol') return <Redirect href="/(tabs)/sangha" />;
  const accent = place('sangha').accent;
  const child = draft.childName.trim();
  const who = child || 'your child';
  const year = Number(draft.birthYear);
  const age = /^\d{4}$/.test(draft.birthYear) ? thisYear() - year : null;
  const validYear = age !== null && age >= 0 && age < 18;
  const step1Ready = child.length > 0 && validYear && draft.parentName.trim().length > 0 && !!draft.relationship && draft.consent;
  const back = () => router.canGoBack() ? router.back() : router.replace({ pathname: '/programme/[id]', params: { id: programme.id } });
  const submit = async () => {
    if (busy || !gate()) return;
    setBusy(true);
    try { await enrol(); router.replace({ pathname: '/enrol/[programme]/done', params: { programme: programme.id } }); } finally { setBusy(false); }
  };
  if (enrolled && !busy) return <Redirect href={{ pathname: '/enrol/[programme]/done', params: { programme: programme.id } }} />;

  return <Screen place="sangha" footer={<Foot>
    {step === 1 ? <Button label="Continue" disabled={!step1Ready} onPress={() => setStep(2)} />
      : <Button label={busy ? 'Enrolling…' : `Enrol ${child}`} disabled={busy} onPress={submit} />}
  </Foot>}>
    <DetailHeader backLabel={step === 1 ? programme.name : 'Step 1'} onBack={step === 1 ? back : () => setStep(1)} />
    {step === 1 ? <>
      <TitleBlock wide title="Enrol your child" sub="Step 1 of 2 · about the child" />
      <View style={styles.form}>
        <Field label="Child’s first name"><Input value={draft.childName} onChangeText={t => setDraft({ childName: t })} placeholder="First name" autoCapitalize="words" accessibilityLabel="Child’s first name" /></Field>
        <Field label="Year of birth"><Input value={draft.birthYear} onChangeText={t => setDraft({ birthYear: t.replace(/\D/g, '').slice(0, 4) })} placeholder="For example 2018" keyboardType="number-pad" maxLength={4} accessibilityLabel="Year of birth"
          right={age !== null && validYear ? <T variant="meta">{`age ${age}`}</T> : null} /></Field>
        <T variant="item" style={styles.parent}>You, the parent or guardian</T>
        <Field label="Your name"><Input value={draft.parentName} onChangeText={t => setDraft({ parentName: t })} placeholder="Your name" autoComplete="name" autoCapitalize="words" accessibilityLabel="Your name" /></Field>
        <Field label={`Your relationship to ${who}`}><SelectField title="Your relationship" placeholder="Choose" value={draft.relationship} options={relationships} onChange={v => setDraft({ relationship: v })} /></Field>
        <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: draft.consent }} aria-checked={draft.consent} onPress={() => setDraft({ consent: !draft.consent })}
          accessibilityLabel={`I am ${who}’s parent or guardian. I agree to ${who} taking part in ${programme.name}, and to the ashram contacting me about classes.`}
          style={[styles.consent, { backgroundColor: colors.card, borderColor: draft.consent ? colors.text : colors.hairline, borderWidth: draft.consent ? Z.focusBorder : Z.border }]}>
          {draft.consent ? <Tick place="none" size={G.hallBadge * .65} /> : <View style={[styles.box, { borderColor: colors.faint }]}><Icon name="check" size={Z.smallIcon} color={colors.transparent} /></View>}
          <T variant="body" style={{ flex: 1, fontSize: Z.smallText }}>{`I am ${who}’s parent or guardian. I agree to ${who} taking part in ${programme.name}, and to the ashram contacting me about classes.`}</T>
        </Pressable>
      </View>
    </> : <>
      <TitleBlock wide title={`Enrol ${child}`} sub="Step 2 of 2 · how we reach you" />
      <View style={styles.form}>
        <Field label="Your mobile"><Input state="locked" value={profile?.phoneMasked || '[Verified number]'} accessibilityLabel="Your mobile, verified"
          right={<View style={styles.verified}><Icon name="check" size={Z.smallIcon} color={accent} strokeWidth={2.6} /><T variant="meta" color={accent} style={{ fontFamily: fonts.uiSemibold }}>Verified</T></View>} /></Field>
        <Field label="Email" optional="Optional, for term letters"><Input value={draft.email} onChangeText={t => setDraft({ email: t })} placeholder="Email address" keyboardType="email-address" autoCapitalize="none" autoComplete="email" accessibilityLabel="Email, optional" /></Field>
        <Field label={`Anything the teachers should know about ${child}?`} optional="Optional"><Input multiline value={draft.notes} onChangeText={t => setDraft({ notes: t })} placeholder="Allergies, health, anything that helps" accessibilityLabel="Anything the teachers should know, optional" /></Field>
        <Card style={styles.fee}>
          <View style={{ flex: 1 }}><T variant="item">Fee</T><T variant="meta">Paid by UPI after you enrol, if there is one</T></View>
          <Slot label="fee per term" />
        </Card>
      </View>
    </>}
    <View style={styles.end} />
  </Screen>;
}
const styles = StyleSheet.create({
  form: { paddingHorizontal: G.copyGutter, paddingTop: S.actionTop, gap: S.stepper },
  parent: { marginTop: S.xs }, verified: { flexDirection: 'row', alignItems: 'center', gap: S.xs },
  consent: { borderRadius: R.card, padding: S.cardPad, flexDirection: 'row', alignItems: 'flex-start', gap: S.row },
  box: { width: G.hallBadge * .65, height: G.hallBadge * .65, borderRadius: R.pill, borderWidth: Z.controlBorder, alignItems: 'center', justifyContent: 'center' },
  fee: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: S.row }, end: { height: S.sectionTop },
});
