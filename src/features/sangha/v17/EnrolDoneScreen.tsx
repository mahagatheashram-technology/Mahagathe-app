import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, StyleSheet, View } from 'react-native';

import { Button, CardRows, FactRow, FocusHeader, Screen, Sheet, T } from '@/components/ui/v17';
import { useEnrolment, useProgramme } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Space as S } from '@/theme/tokens';
import { istDate } from '../format';
import { calendarUrl } from './format';
import { CloseCircle, DirectionsLine, DoneHead, Fact, Foot, Line } from './parts';
import { UpiSheet } from './UpiSheet';

/** Enrolment confirmation. Unpaid: "Pay the fee by UPI". Paid: the fee row shows when it was paid. */
export function EnrolDoneScreen({ programmeId }: { programmeId: string }) {
  const router = useRouter();
  const { colors } = useTheme();
  const programme = useProgramme(programmeId);
  const { enrolment, feeState, markFeePaid, cancel } = useEnrolment(programmeId);
  const [upi, setUpi] = useState(false);
  const [paying, setPaying] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!programme || !enrolment) return <Redirect href={programme ? { pathname: '/programme/[id]', params: { id: programme.id } } : '/(tabs)/sangha'} />;
  const child = enrolment.childName;
  const toProgramme = () => router.canGoBack() ? router.back() : router.replace({ pathname: '/programme/[id]', params: { id: programme.id } });
  const paid = feeState === 'paid';
  const paidOn = enrolment.paidAt ? istDate(enrolment.paidAt) : null;
  const calendar = () => Linking.openURL(calendarUrl({ title: `${programme.name}, ${child}`, startsAt: enrolment.enrolledAt, location: 'Mahagathe Ashram' }));
  const pay = async () => { setPaying(true); try { await markFeePaid(); setUpi(false); } finally { setPaying(false); } };
  const stop = async () => { setBusy(true); try { await cancel(); setConfirm(false); router.replace({ pathname: '/programme/[id]', params: { id: programme.id } }); } finally { setBusy(false); } };
  return <Screen place="sangha" footer={<Foot>
    {paid ? null : <Button label="Pay the fee by UPI" onPress={() => setUpi(true)} />}
    <Button icon="calendar" kind={paid ? 'primary' : 'secondary'} label="Add class dates to calendar" onPress={calendar} />
    <Button kind="tertiary" tone="dim" label="Plans change? Cancel the enrolment" onPress={() => setConfirm(true)} />
  </Foot>}>
    <FocusHeader left="none" right={<CloseCircle onPress={toProgramme} />} />
    <DoneHead title={`${child} is enrolled`} sub={<Line variant="body" style={styles.centre} parts={[`${programme.name}, from `, { slot: 'term start' }]} />} />
    <View style={styles.facts}><CardRows>
      <Fact icon="calendar" title="When" parts={[{ slot: 'day and time' }]} />
      <FactRow icon="pin" title="Mahagathe Ashram" body={<DirectionsLine />} />
      <Fact icon="rupee" title="Fee" parts={paid ? [{ slot: 'fee per term' }, ` · paid ${paidOn ? `${paidOn.day} ${paidOn.month}` : ''} · receipt in Profile`] : [{ slot: 'fee per term' }, ' · not paid yet']} />
      <Fact icon="bell" title="We’ll message you before each class" parts={[`Only you, never ${child}.`]} />
    </CardRows></View>
    <UpiSheet visible={upi} onClose={() => setUpi(false)} busy={paying} onPick={pay}
      summary={<Line parts={[`${programme.name} fee for ${child}, `, { slot: 'fee per term' }]} />} intro="Your app will ask you to approve the payment. Come back here when it’s done." />
    <Sheet visible={confirm} onClose={() => setConfirm(false)} title={`Cancel ${child}’s enrolment?`}>
      <T variant="body" color={colors.meta}>{`${child} will no longer be enrolled in ${programme.name}. You can enrol again later.`}</T>
      <View style={styles.sheetActions}>
        <Button label={busy ? 'Cancelling…' : 'Cancel the enrolment'} disabled={busy} onPress={stop} />
        <Button kind="tertiary" label="Keep the enrolment" onPress={() => setConfirm(false)} />
      </View>
    </Sheet>
  </Screen>;
}
const styles = StyleSheet.create({ centre: { textAlign: 'center' }, facts: { marginHorizontal: S.gutter, marginTop: S.sectionTop - S.sm }, sheetActions: { gap: S.actionGap, marginTop: S.md } });
