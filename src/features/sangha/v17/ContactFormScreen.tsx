import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Button, DetailHeader, FocusHeader, Input, Screen, T, Tag, Tick } from '@/components/ui/v17';
import { emptyContactForm, useContactPrefill, type ContactForm } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Radii as R, v17Sangha as G, v17Size as Z, v17Space as S } from '@/theme/tokens';
import { CityField, CloseCircle, DoneHead, Field, Foot, TitleBlock } from './parts';
import { useAccountGate } from './useAccountGate';

/**
 * The form behind "Register" on a programme (NEW-03).
 * Fields are NEW-01.05 / NEW-03.02, "new copy for review": full name, age, mobile, email, city, parent or guardian
 * details where applicable, and consent to contact. `forChild` (Bala Chetana) asks for the child's name and age and
 * the parent's details (S50.07); otherwise guardian details appear when the age given is under 18.
 * Round 2: the signed-in Bandhu's name, mobile and email are filled in for review (R2-REG-01), and the submit
 * button stays disabled until every required field is valid (R2-REG-02). The server validates again.
 */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** R2-REG-02: true when every required field is valid. Whitespace-only values do not count. */
export function contactFormReady(form: ContactForm, forChild = false): boolean {
  const age = Number(form.age);
  const minor = forChild || (form.age !== '' && age < 18);
  const email = form.email.trim();
  return !!form.fullName.trim() && form.fullName.trim().length >= 2 && age >= 1 && age <= 120 && !!form.city.trim() && form.consent
    && (!email || EMAIL.test(email))
    && (minor ? !!form.guardianName?.trim() && form.guardianMobile?.length === 10 : form.mobile.length === 10);
}
export function ContactFormScreen({ title, intro, submitLabel, thanks, backLabel, onBack, forChild = false, submitted, onSubmit, place = 'sangha', tag }: {
  /** Which form this is, shown above the title: "Practice · Samatha Meditation", "Sangha · Yuva Chetana". */
  tag: string;
  /** Round 2: Practice registration uses the Practice place. */
  place?: 'sangha' | 'practice';
  title: string; intro?: string; submitLabel: string;
  /** Approved confirmation, split at its first sentence: "Thank you, Bandhu." + the rest. */
  thanks: string;
  backLabel: string; onBack: () => void; forChild?: boolean; submitted: boolean;
  onSubmit: (form: ContactForm) => Promise<void>;
}) {
  const { colors } = useTheme();
  const gate = useAccountGate();
  const [form, setForm] = useState<ContactForm>(emptyContactForm);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (patch: Partial<ContactForm>) => { setForm(f => ({ ...f, ...patch })); setError(''); };
  // R2-REG-01: fill empty fields once from the account; the Bandhu can still correct them. Never overwrite typing.
  const prefill = useContactPrefill();
  const filled = useRef(false);
  useEffect(() => {
    if (!prefill || filled.current) return;
    filled.current = true;
    // A child's form (Bala Chetana): the signed-in Bandhu is the parent, so their details go in the parent fields.
    setForm(f => forChild
      ? { ...f, guardianName: f.guardianName || prefill.fullName, guardianMobile: f.guardianMobile || prefill.mobile, email: f.email || prefill.email }
      : { ...f, fullName: f.fullName || prefill.fullName, mobile: f.mobile || prefill.mobile, email: f.email || prefill.email });
  }, [prefill, forChild]);

  if (submitted && !busy) {
    const cut = thanks.indexOf('. ') + 1;
    return <Screen place={place} footer={<Foot><Button label="Done" onPress={onBack} /></Foot>}>
      <FocusHeader left="none" right={<CloseCircle onPress={onBack} />} />
      <DoneHead title={thanks.slice(0, cut)} sub={thanks.slice(cut).trim()} />
    </Screen>;
  }

  const age = Number(form.age);
  const minor = forChild || (form.age !== '' && age < 18);
  const digits = (t: string) => t.replace(/\D/g, '').slice(0, 10);
  const ready = contactFormReady(form, forChild);
  const submit = async () => {
    if (!ready || busy || !gate()) return;
    setBusy(true);
    try { await onSubmit(minor ? { ...form, mobile: '' } : { ...form, guardianName: '', guardianMobile: '' }); }
    catch { setError('We could not send this. Please try again.'); }
    finally { setBusy(false); }
  };

  return <Screen place={place} footer={<Foot>
    {error ? <T variant="meta" accessibilityRole="alert" color={colors.redText} style={styles.centre}>{error}</T> : null}
    {!ready && !error ? <T variant="meta" tone="meta" style={styles.centre}>Fill in every field, and tick the consent, to continue.</T> : null}
    <Button label={busy ? 'Sending…' : submitLabel} disabled={busy || !ready} onPress={submit} />
  </Foot>}>
    <DetailHeader backLabel={backLabel} onBack={onBack} />
    <Tag label={tag} place={place} style={styles.tag} />
    <TitleBlock wide title={title} sub={intro} />
    <View style={styles.form}>
      <Field label={forChild ? 'Child’s full name' : 'Full name'}><Input value={form.fullName} onChangeText={t => set({ fullName: t })} autoCapitalize="words" autoComplete={forChild ? 'off' : 'name'} accessibilityLabel={forChild ? 'Child’s full name' : 'Full name'} /></Field>
      <Field label={forChild ? 'Child’s age' : 'Age'}><Input value={form.age} onChangeText={t => set({ age: t.replace(/\D/g, '').slice(0, 3) })} keyboardType="number-pad" maxLength={3} accessibilityLabel={forChild ? 'Child’s age' : 'Age'} /></Field>
      {minor ? <>
        <T variant="item" style={styles.section}>Parent or guardian</T>
        <Field label="Parent or guardian’s name"><Input value={form.guardianName} onChangeText={t => set({ guardianName: t })} autoCapitalize="words" accessibilityLabel="Parent or guardian’s name" /></Field>
        <Field label="Parent or guardian’s mobile"><Input value={form.guardianMobile} onChangeText={t => set({ guardianMobile: digits(t) })} keyboardType="phone-pad" placeholder="10-digit number" accessibilityLabel="Parent or guardian’s mobile" /></Field>
      </> : <Field label="Mobile"><Input value={form.mobile} onChangeText={t => set({ mobile: digits(t) })} keyboardType="phone-pad" autoComplete="tel" placeholder="10-digit number" accessibilityLabel="Mobile" /></Field>}
      <Field label="Email" optional="Optional"><Input value={form.email} onChangeText={t => set({ email: t.trim() })} keyboardType="email-address" autoCapitalize="none" autoComplete="email" accessibilityLabel="Email, optional" /></Field>
      <Field label="City"><CityField value={form.city} onChange={city => set({ city })} /></Field>
      <Pressable accessibilityRole="checkbox" accessibilityState={{ checked: form.consent }} aria-checked={form.consent} onPress={() => set({ consent: !form.consent })}
        accessibilityLabel="Consent to contact. I agree to the Mahagathe team contacting me about this."
        style={[styles.consent, { backgroundColor: colors.card, borderColor: form.consent ? colors.text : colors.hairline, borderWidth: form.consent ? Z.focusBorder : Z.border }]}>
        {form.consent ? <Tick place="none" size={G.hallBadge * .65} /> : <View style={[styles.box, { borderColor: colors.faint }]}><Icon name="check" size={Z.smallIcon} color={colors.transparent} /></View>}
        <View style={styles.flex}><T variant="item">Consent to contact</T><T variant="body" style={{ fontSize: Z.smallText }}>I agree to the Mahagathe team contacting me about this.</T></View>
      </Pressable>
    </View>
    <View style={styles.end} />
  </Screen>;
}
const styles = StyleSheet.create({
  tag: { marginLeft: G.copyGutter, marginTop: S.header },
  form: { paddingHorizontal: G.copyGutter, paddingTop: S.actionTop, gap: S.stepper },
  section: { marginTop: S.xs }, centre: { textAlign: 'center' }, flex: { flex: 1, gap: S.xxs },
  consent: { borderRadius: R.card, padding: S.cardPad, flexDirection: 'row', alignItems: 'flex-start', gap: S.row },
  box: { width: G.hallBadge * .65, height: G.hallBadge * .65, borderRadius: R.pill, borderWidth: Z.controlBorder, alignItems: 'center', justifyContent: 'center' },
  end: { height: S.sectionTop },
});
