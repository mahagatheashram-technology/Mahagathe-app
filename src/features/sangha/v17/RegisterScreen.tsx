import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Button, Card, DetailHeader, Input, OptionGrid, Screen, Stepper, T } from '@/components/ui/v17';
import { useEvents, useProfile, useRegistration } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Sangha as G, v17Size as Z, v17Space as S } from '@/theme/tokens';
import { mediumDate, withoutYear } from './format';
import { Field, Foot, Line, SelectField, TitleBlock } from './parts';
import { useAccountGate } from './useAccountGate';

const ageOptions = Array.from({ length: 12 }, (_, i) => ({ value: String(i), label: i === 0 ? 'Under 1' : String(i) }));
const MAX_PEOPLE = 9;

/** Register for a gathering: name, party size, children's ages, an optional note. Guests are sent to sign in first. */
export function RegisterScreen({ id }: { id: string }) {
  const router = useRouter();
  const { place } = useTheme();
  const events = useEvents();
  const event = events?.find(e => e.id === id) ?? null;
  const profile = useProfile();
  const registration = useRegistration(id);
  const gate = useAccountGate();
  const [name, setName] = useState(profile?.displayName ?? '');
  const [party, setParty] = useState(registration.party || 1);
  const [ages, setAges] = useState<string[]>(registration.children.map(String));
  const [childrenYes, setChildrenYes] = useState(registration.children.length > 0);
  const [note, setNote] = useState(registration.note);
  const [busy, setBusy] = useState(false);
  const back = () => router.canGoBack() ? router.back() : router.replace('/(tabs)/sangha');

  if (events !== undefined && !event) return <Screen place="sangha">
    <DetailHeader backLabel="Sangha" onBack={back} />
    <TitleBlock wide title="This gathering has ended" sub="New dates will appear in the calendar when they are announced." />
  </Screen>;
  const short = event ? withoutYear(event.title) : 'the gathering';
  const accent = place('sangha').accent;
  const ready = name.trim().length > 0 && (!childrenYes || (ages.length > 0 && ages.every(Boolean)));

  const changeParty = (n: number) => {
    setParty(n);
    if (ages.length > n - 1) setAges(ages.slice(0, Math.max(0, n - 1)));
    if (n < 2) setChildrenYes(false);
  };
  const choose = (value: string) => {
    const yes = value === 'yes';
    setChildrenYes(yes);
    if (yes) { setParty(Math.max(party, 2)); if (!ages.length) setAges(['']); } else setAges([]);
  };
  const addChild = () => { setAges([...ages, '']); setParty(Math.max(party, ages.length + 2)); };
  const confirm = async () => {
    if (!ready || busy || !gate()) return;
    setBusy(true);
    try {
      await registration.register({ name: name.trim(), party, children: childrenYes ? ages.map(Number) : [], note: note.trim() });
      router.replace({ pathname: '/event/[id]/registered', params: { id } });
    } finally { setBusy(false); }
  };

  return <Screen place="sangha" footer={<Foot><Button label={busy ? 'Confirming…' : 'Confirm registration'} disabled={!ready || busy} onPress={confirm} /></Foot>}>
    <DetailHeader backLabel={short} onBack={back} />
    <TitleBlock wide title={`Register for ${short}`} eyebrow={event ? `${mediumDate(event.startsAt)} · ${event.place}` : undefined} />
    <View style={styles.form}>
      <Field label="Your name"><Input value={name} onChangeText={setName} placeholder="Your name" autoComplete="name" textContentType="name" autoCapitalize="words" accessibilityLabel="Your name" /></Field>
      <Field label="Mobile"><Input state="locked" value={profile?.phoneMasked ?? '[Verified number]'} accessibilityLabel="Mobile, verified"
        right={<View style={styles.verified}><Icon name="check" size={Z.smallIcon} color={accent} strokeWidth={2.6} /><T variant="meta" color={accent} style={{ fontFamily: fonts.uiSemibold }}>Verified</T></View>} /></Field>
      <Field label="How many people, including you and any children?"><Stepper value={party} onChange={changeParty} min={Math.max(1, ages.length + 1)} max={MAX_PEOPLE} /></Field>
      <Field label="Any children under 12 coming?">
        <OptionGrid centered accessibilityLabel="Children under 12" value={childrenYes ? 'yes' : 'no'} onChange={choose}
          options={[{ value: 'no', label: 'No' }, { value: 'yes', label: 'Yes', disabled: party >= MAX_PEOPLE && !childrenYes }]} />
      </Field>
      {childrenYes ? <Card>
        <T variant="item">Their ages</T>
        {ages.map((age, i) => <View key={i} style={styles.child}>
          <T variant="body" style={styles.flex}>{`Child ${i + 1}`}</T>
          <SelectField style={styles.age} title={`Age of child ${i + 1}`} accessibilityLabel={`Age of child ${i + 1}`} placeholder="Age" value={age} options={ageOptions}
            onChange={v => setAges(ages.map((a, j) => j === i ? v : a))} />
        </View>)}
        <Button kind="tertiary" size="small" label="+ Add another child" disabled={party >= MAX_PEOPLE} onPress={addChild} style={styles.add} />
        <Line parts={['So the ashram can plan ', { slot: 'what is arranged for children' }, '.']} />
      </Card> : null}
      <Field label="Anything we should know?" optional="Optional"><Input multiline value={note} onChangeText={setNote} placeholder="Food needs, access, a question" accessibilityLabel="Anything we should know? Optional" /></Field>
    </View>
    <View style={styles.end} />
  </Screen>;
}
const styles = StyleSheet.create({
  form: { paddingHorizontal: G.copyGutter, paddingTop: S.actionTop, gap: S.stepper + S.sm },
  verified: { flexDirection: 'row', alignItems: 'center', gap: S.xs },
  child: { flexDirection: 'row', alignItems: 'center', gap: S.row, marginTop: S.lg }, flex: { flex: 1 },
  age: { width: G.childAge }, add: { paddingHorizontal: 0 }, end: { height: S.sectionTop },
});
