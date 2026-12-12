import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View, type PressableProps } from 'react-native';

import { Button, Card, CardRows, DateTile, DetailHeader, HeroHeader, ImageSlot, Screen, Slot, T } from '@/components/ui/v17';
import { photos, useCalendarItems, useClassGoing, useEnrolment, useProgramme, type Programme } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Size as Z, v17Space as S } from '@/theme/tokens';
import { istDate } from '../format';
import { Fact, Foot, GoingMark, Line, Note, TitleBlock, ClassGoingSheet } from './parts';
import { useAccountGate } from './useAccountGate';

/** A programme page. Yuva Chetana and Dhyanodaya share the member layout; Bala Chetana has a photo and parents enrol. */
export function ProgrammeScreen({ id }: { id: string }) {
  const router = useRouter();
  const programme = useProgramme(id);
  const back = () => router.canGoBack() ? router.back() : router.replace('/(tabs)/sangha');
  if (!programme) return <Screen place="sangha"><DetailHeader backLabel="Sangha" onBack={back} /><TitleBlock wide title="This programme isn’t available" sub="Programmes are listed on the Sangha tab." /></Screen>;
  return programme.kind === 'enrol' ? <EnrolProgramme programme={programme} back={back} /> : <MemberProgramme programme={programme} back={back} />;
}

function MemberProgramme({ programme, back }: { programme: Programme; back: () => void }) {
  const { colors } = useTheme();
  const gate = useAccountGate();
  const membership = useEnrolment(programme.id);
  const going = useClassGoing();
  const next = useCalendarItems(1).find(i => i.programmeId === programme.id) ?? null;
  const [sheet, setSheet] = useState(false);
  const [busy, setBusy] = useState(false);
    const change = async (join: boolean) => { if (join && !gate()) return; setBusy(true); try { await (join ? membership.join() : membership.leave()); } finally { setBusy(false); } };
  const d = next ? istDate(next.startsAt) : null;
  return <Screen place="sangha" footer={<Foot>
    {membership.member ? <>
      <Note icon="check" centered>{`You’re a member. We tell you about every class.`}</Note>
      <Button kind="tertiary" tone="dim" label={`Leave ${programme.name}`} disabled={busy} onPress={() => change(false)} />
    </> : <Button label={busy ? 'Joining…' : 'Register'} disabled={busy} onPress={() => change(true)} />}
  </Foot>}>
    <DetailHeader backLabel="Sangha" onBack={back} />
    <ImageSlot place="sangha" icon="group" ratio={Z.imageWide} caption={`Photo · ${programme.name} class`} style={styles.cover} />
    <TitleBlock wide mark={programme.titleDev} title={programme.name} sub={<View style={styles.intro}>
      <T variant="body" color={colors.meta}>{programme.ageRange ? `For ages ${programme.ageRange}` : programme.tagline}</T>
      <About programme={programme} />
    </View>} />
    <View style={styles.facts}><CardRows>
      <Fact icon="pin" title="Where" parts={['Mahagathe Ashram, ', { slot: 'city' }]} />
      <Fact icon="rupee" title="Cost" parts={[{ slot: 'free or fee' }]} />
      <Fact icon="users" title="Who leads it" parts={[{ slot: 'names or roles of the guides' }]} />
    </CardRows></View>
    <Card style={styles.next}>
      <View style={styles.nextRow}>
        {d && next ? <DateTile month={d.month} day={d.day} weekday={d.weekdayShort} /> : null}
        <View style={styles.flex}>
          <T variant="meta">Next class</T>
          {next ? <>
            <T variant="item">{next.meta.split(',')[0]}</T>
            {next.going ? <Pressable2 onPress={() => setSheet(true)}><GoingMark /></Pressable2> : <Button size="small" kind="secondary" label="I’m coming" onPress={async () => { if (!gate()) return; await going.set(next.id, true); setSheet(true); }} style={styles.coming} />}
          </> : <Line parts={[{ slot: 'next class date and time' }]} />}
        </View>
      </View>
    </Card>
    <ClassGoingSheet item={sheet && next ? { ...next, going: true } : null} onClose={() => setSheet(false)} onCancel={async item => { setSheet(false); await going.set(item.id, false); }} />
  </Screen>;
}

function EnrolProgramme({ programme, back }: { programme: Programme; back: () => void }) {
  const router = useRouter();
  const { enrolment } = useEnrolment(programme.id);
  return <Screen place="sangha" edgeToEdgeTop footer={<Foot note={programme.parentNote ?? 'For parents and guardians.'}>
    {enrolment
      ? <Button label={`See ${enrolment.childName}’s enrolment`} onPress={() => router.push({ pathname: '/enrol/[programme]/done', params: { programme: programme.id } })} />
      : <Button label="Register" onPress={() => router.push({ pathname: '/enrol/[programme]', params: { programme: programme.id } })} />}
  </Foot>}>
    <HeroHeader source={programme.heroPhoto ? photos[programme.heroPhoto] : undefined} slot={{ caption: `Photo · ${programme.name}`, icon: 'group' }} backLabel="Sangha" onBack={back} accessibilityLabel={programme.name} />
    <TitleBlock mark={programme.titleDev} hero wide title={programme.name} sub={<View style={styles.intro}><About programme={programme} /></View>} />
    <View style={styles.facts}><CardRows>
      <Fact icon="child" title="Ages" parts={[{ slot: 'age range' }]} />
      <Fact icon="calendar" title="When" parts={[{ slot: 'day and time, term dates' }]} />
      <Fact icon="pin" title="Where" parts={['Mahagathe Ashram, ', { slot: 'city' }]} />
      <Fact icon="rupee" title="Fee" parts={[{ slot: 'free or fee per term' }]} />
      <Fact icon="shieldCheck" title="Safety" parts={['A parent or guardian enrols each child and gives consent. We contact only the parent.']} />
    </CardRows></View>
    <View style={styles.end} />
  </Screen>;
}

/** "What is it?" and "What we do" (approved), or a placeholder until the programme page is delivered. */
function About({ programme }: { programme: Programme }) {
  const { colors } = useTheme();
  const ready = programme.about && !programme.about.startsWith('[');
  if (!ready) return <Slot label={`what ${programme.name} is, approved by the team`} />;
  return <>
    <T variant="item">What is it?</T><T variant="body" color={colors.meta}>{programme.about}</T>
    {programme.whatWeDo ? <><T variant="item">What we do</T><T variant="body" color={colors.meta}>{programme.whatWeDo}</T></> : null}
  </>;
}

function Pressable2(props: PressableProps) { return <Pressable accessibilityRole="button" accessibilityLabel="You’re going. Open details" {...props} />; }

const styles = StyleSheet.create({
  cover: { marginHorizontal: S.gutter, marginTop: S.header }, intro: { gap: S.row, marginTop: S.sm }, slot: { marginTop: S.md },
  facts: { marginHorizontal: S.gutter, marginTop: S.header + S.xs }, end: { height: S.sectionTop },
  next: { marginHorizontal: S.gutter, marginTop: S.cardGap, marginBottom: S.sectionTop }, nextRow: { flexDirection: 'row', alignItems: 'center', gap: S.input },
  flex: { flex: 1, minWidth: 0 }, coming: { marginTop: S.sm },
});
