import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Button, Card, FocusHeader, Screen, T } from '@/components/ui/v17';
import { isLiveBackend, useGiveOutcome, usePayDonation, useReceipts, type GiveOutcome } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Radii as R, v17Sangha as G, v17Size as Z, v17Space as S } from '@/theme/tokens';
import { EIGHTY_G_CONFIRMED, dayMonth, formatRupees, fullDate, ordinal, timeOfDay } from './format';
import { CloseCircle, DoneHead, Foot, Note } from './parts';
import { saveReceipts } from './receiptFile';

/** After UPI: "Thank you" with the receipt, or "The payment didn't go through". */
export function GiveResultScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const outcome = useGiveOutcome(id);
  if (outcome === undefined) return <Screen place="sangha"><View style={styles.failed}><T variant="body" style={styles.centre}>Checking your payment…</T></View></Screen>;
  if (!outcome) return <Redirect href="/give" />;
  return outcome.status === 'success' ? <Thanks outcome={outcome} /> : outcome.status === 'pending' ? <Pending outcome={outcome} /> : <Failed outcome={outcome} />;
}

function useLeave() {
  const router = useRouter();
  // Give replaced itself with this screen, so Back returns to wherever Give was opened.
  return () => router.canGoBack() ? router.back() : router.replace('/(tabs)/sangha');
}

function Thanks({ outcome }: { outcome: GiveOutcome }) {
  const { colors } = useTheme();
  const leave = useLeave();
  const { download } = useReceipts();
  const [message, setMessage] = useState('');
  const rows: [string, string][] = [
    ['Amount', formatRupees(outcome.amount)],
    ['To', `Mahagathe Foundation, for ${outcome.causeName}`],
    ['Date', `${fullDate(outcome.date)}, ${timeOfDay(outcome.date)}`],
    ['Receipt no.', outcome.ref],
    ...(outcome.upiRef ? [['UPI reference', outcome.upiRef] as [string, string]] : []),
    ...(outcome.repeat && outcome.dayOfMonth ? [['Repeats', `Monthly, on the ${ordinal(outcome.dayOfMonth)}`] as [string, string]] : []),
    ...(EIGHTY_G_CONFIRMED ? [['80G receipt', outcome.panLast4 ? `Yes, PAN ending ${outcome.panLast4}` : 'No'] as [string, string]] : []),
  ];
  const next = outcome.repeat && outcome.nextDate ? `The next gift is on ${dayMonth(outcome.nextDate)}.` : null;
  const sub = <View style={styles.thanks}>
    <T variant="body" color={colors.meta} style={styles.centre}>Your contribution has been received. Your donation receipt is available.</T>
    {next ? <T variant="meta" style={styles.centre}>{next}</T> : null}
    <T variant="body" style={styles.centre}>Swastham Shantam Sampoornam.</T>
  </View>;
  return <Screen place="sangha" footer={<Foot>
    <Button icon="receipt" kind="secondary" label="Download receipt" onPress={async () => { const r = await download(outcome.id); setMessage(r.ok && await saveReceipts(r.receipts) ? '' : 'We could not download the receipt. Please try again.'); }} />
    {message ? <T variant="meta" accessibilityLiveRegion="polite" style={styles.centre}>{message}</T> : null}
    <Button kind="tertiary" label="Done" onPress={leave} />
  </Foot>}>
    <FocusHeader left="none" right={<CloseCircle onPress={leave} />} />
    <DoneHead title="Thank you, Bandhu, for your participation in Seva." sub={sub} />
    <Card style={styles.receipt}>
      <View style={styles.receiptHead}><T variant="section">Receipt</T></View>
      {rows.map(([k, v]) => <View key={k} style={[styles.kv, { borderTopColor: colors.hairline }]}>
        <T variant="meta" style={{ fontSize: Z.smallText }}>{k}</T>
        <T variant="item" style={{ fontSize: Z.smallText, textAlign: 'right', flexShrink: 1 }}>{v}</T>
      </View>)}
    </Card>
  </Screen>;
}

/** Razorpay has not confirmed the payment yet (the donor closed the page, or the bank is slow). */
function Pending({ outcome }: { outcome: GiveOutcome }) {
  const { colors } = useTheme();
  const leave = useLeave();
  const pay = usePayDonation();
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState('');
  // iOS pays in Safari: check quietly whenever the person comes back to the app.
  useEffect(() => {
    if (!pay) return;
    const sub = AppState.addEventListener('change', next => { if (next === 'active') void pay.check(outcome.id).catch(() => { /* "Check again" stays. */ }); });
    return () => sub.remove();
  }, [pay, outcome.id]);
  const again = async () => {
    if (!pay || busy) return; setBusy(true); setMessage('');
    try { if (await pay.check(outcome.id) === 'pending') setMessage('Not confirmed yet. If you paid, it can take a few minutes.'); }
    catch { setMessage('We could not check just now. Please try again.'); }
    finally { setBusy(false); }
  };
  return <Screen place="sangha" footer={<Foot>
    <Button label="Check again" disabled={busy} onPress={again} />
    {message ? <T variant="meta" accessibilityLiveRegion="polite" style={styles.centre}>{message}</T> : null}
    <Button kind="tertiary" tone="dim" label="Done" onPress={leave} />
  </Foot>}>
    <FocusHeader left="none" right={<CloseCircle onPress={leave} />} />
    <View style={styles.failed}>
      <View style={[styles.badge, { backgroundColor: colors.skeleton }]}><Icon name="clock" size={G.thumb / 2} color={colors.meta} strokeWidth={2.2} /></View>
      <T variant="title" style={styles.centre}>Confirming your payment</T>
      <T variant="body" color={colors.meta} style={styles.centre}>If you completed the payment, it will be confirmed here shortly. If you did not, nothing has been charged.</T>
    </View>
    <Card style={styles.card}><Note icon="info">{`Your reference is ${outcome.ref} if you need to ask us.`}</Note></Card>
  </Screen>;
}

function Failed({ outcome }: { outcome: GiveOutcome }) {
  const router = useRouter();
  const { colors } = useTheme();
  const leave = useLeave();
  return <Screen place="sangha" footer={<Foot>
    <Button label="Try again" onPress={() => router.replace('/give')} />
    {isLiveBackend ? null : <Button kind="secondary" label="Use another UPI app" onPress={() => router.replace({ pathname: '/give', params: { upi: '1' } })} />}
    <Button kind="tertiary" tone="dim" label="Not now" onPress={leave} />
  </Foot>}>
    <FocusHeader left="none" right={<CloseCircle onPress={leave} />} />
    <View style={styles.failed}>
      <View style={[styles.badge, { backgroundColor: colors.skeleton }]}><Icon name="alert" size={G.thumb / 2} color={colors.meta} strokeWidth={2.2} /></View>
      <T variant="title" style={styles.centre}>The payment didn’t go through</T>
      <T variant="body" color={colors.meta} style={styles.centre}>Your contribution has not been confirmed. Please check your payment status before attempting again.</T>
    </View>
    <Card style={styles.card}><Note icon="info">{`If your bank shows a debit, it is usually returned to you automatically. The reference is ${outcome.ref} if you need to ask us.`}</Note></Card>
  </Screen>;
}

const styles = StyleSheet.create({
  receipt: { marginHorizontal: S.gutter, marginTop: S.sectionTop - S.sm, paddingBottom: S.sm },
  receiptHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingBottom: S.md },
  kv: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: S.row, paddingVertical: S.lg, borderTopWidth: Z.border },
  thanks: { gap: S.md, alignItems: 'center' },
  centre: { textAlign: 'center' },
  failed: { paddingTop: S.sectionTop + S.sm, paddingHorizontal: G.copyGutter, alignItems: 'center', gap: S.md },
  badge: { width: Z.badge, height: Z.badge, borderRadius: R.pill, alignItems: 'center', justifyContent: 'center', marginBottom: S.md },
  card: { marginHorizontal: S.gutter, marginTop: S.sectionTop - S.sm },
});
