import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Button, Card, CardRows, DetailHeader, Input, ListRow, OptionGrid, Screen, SectionTitle, Sheet, T, Tick } from '@/components/ui/v17';
import { useDonationOptions, useGift } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Radii as R, v17Size as Z, v17Space as S } from '@/theme/tokens';
import { EIGHTY_G_CONFIRMED, dayMonth, formatRupees, fullDate } from './format';
import { Foot, TitleBlock } from './parts';

/** Manage the monthly gift (opened from Profile; Back says "You"). Change amount or cause, skip a month, or stop. */
export function GiftScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const options = useDonationOptions();
  const { gift, history, change, setSkipNext, stop } = useGift();
  const [sheet, setSheet] = useState<'amount' | 'cause' | 'stop' | null>(null);
  const [choice, setChoice] = useState<string>();
  const [other, setOther] = useState('');
  const [busy, setBusy] = useState(false);
  const back = () => router.canGoBack() ? router.back() : router.replace('/profile');
  const run = async (job: () => Promise<void>) => { setBusy(true); try { await job(); setSheet(null); } finally { setBusy(false); } };

  if (!gift) return <Screen place="none" footer={<Foot><Button label="Give dāna" onPress={() => router.push('/give')} /></Foot>}>
    <DetailHeader backLabel="You" onBack={back} />
    <TitleBlock wide title="Your monthly donation" />
    <Card style={styles.card}><T variant="section">No monthly donation yet</T><T variant="body" color={colors.meta}>Choose “Repeat every month” when you give, and it will appear here.</T></Card>
  </Screen>;

  const next = dayMonth(gift.nextDate);
  const cause = options?.purposes.find(c => c.id === gift.causeId);
  const causeLine = cause ? `${cause.name}, ${cause.tagline.charAt(0).toLowerCase()}${cause.tagline.slice(1)}` : gift.causeName;
  const noPresets = (options?.presets ?? []).length === 0;
  const picked = choice === 'other' || noPresets ? Number(other) || 0 : Number(choice) || 0;
  const amounts = [...(options?.presets ?? []).slice(0, 3).map(n => ({ value: String(n), label: formatRupees(n) })), { value: 'other', label: 'Other' }];
  return <Screen place="none" footer={<Foot note="Stops future gifts and cancels the AutoPay. Past receipts stay here.">
    <Button kind="tertiary" tone="red" label="Stop the monthly donation" onPress={() => setSheet('stop')} />
  </Foot>}>
    <DetailHeader backLabel="You" onBack={back} />
    <TitleBlock wide title="Your monthly donation" />
    <Card style={styles.card}>
      <T variant="display" accessibilityLabel={`${formatRupees(gift.amount)} a month`}>{formatRupees(gift.amount)} <T variant="body" color={colors.meta}>a month</T></T>
      <T variant="body" style={styles.cause}>{`To ${causeLine}`}</T>
      <T variant="meta">{`Next on ${next}${gift.skipped ? ' (skipped)' : ''} · UPI AutoPay${EIGHTY_G_CONFIRMED && gift.has80G ? ' · 80G receipt' : ''}`}</T>
    </Card>
    <SectionTitle>Manage monthly donation</SectionTitle>
    <View style={styles.rows}>
      <CardRows>
        <ListRow icon="rupee" title="Change the amount" onPress={() => { setChoice(undefined); setOther(''); setSheet('amount'); }} />
        <ListRow icon="gift" title="Change where it goes" onPress={() => setSheet('cause')} />
        <ListRow icon="clock" title={gift.skipped ? 'Skipping next month' : 'Skip next month'}
          meta={gift.skipped ? `Gives nothing on ${next}. Tap to give as usual.` : `Gives nothing on ${next}, then carries on`}
          right={gift.skipped ? <Tick /> : 'chevron'} onPress={() => setSkipNext(!gift.skipped)} />
        <ListRow icon="receipt" title="View receipts" onPress={() => router.push('/receipts')} />
      </CardRows>
    </View>
    {history.length ? <>
      <SectionTitle>This donation so far</SectionTitle>
      <View style={styles.gutter}><CardRows>{history.map(r => <ListRow key={r.id} title={fullDate(r.date)} accessibilityLabel={`${fullDate(r.date)}, ${formatRupees(r.amount)}. Open receipts`}
        right={<View style={styles.amount}><T variant="item">{formatRupees(r.amount)}</T><Icon name="chevronRight" size={Z.smallIcon} color={colors.faint} strokeWidth={2} /></View>}
        onPress={() => router.push('/receipts')} />)}</CardRows></View>
    </> : null}
    <View style={styles.end} />

    <Sheet visible={sheet === 'amount'} onClose={() => setSheet(null)} title="Enter your contribution amount">
      {noPresets ? null : <OptionGrid centered accessibilityLabel="Amount" options={amounts} value={choice} onChange={setChoice} />}
      {choice === 'other' || noPresets ? <Input value={other} onChangeText={t => setOther(t.replace(/\D/g, '').slice(0, 7))} keyboardType="number-pad" placeholder="₹" accessibilityLabel="Amount in rupees" /> : null}
      <Button label={picked >= 1 ? `Save ${formatRupees(picked)} a month` : 'Enter your contribution amount'} disabled={picked < 1 || busy} onPress={() => run(() => change({ amount: picked }))} />
    </Sheet>
    <Sheet visible={sheet === 'cause'} onClose={() => setSheet(null)} title="Where should it go?">
      {(options?.purposes ?? []).map(c => { const on = c.id === gift.causeId; return <Pressable key={c.id} accessibilityRole="radio" accessibilityState={{ selected: on, checked: on }} accessibilityLabel={`${c.name}, ${c.tagline}`}
        onPress={() => run(() => change({ causeId: c.id }))} style={[styles.pick, { borderColor: on ? colors.selBorder : colors.optionBorder, backgroundColor: on ? colors.selFill : colors.card }]}>
        <View style={{ flex: 1 }}><T variant="item" color={on ? colors.selText : colors.text}>{c.name}</T><T variant="meta" color={on ? colors.selText : colors.meta}>{c.tagline}</T></View>
        {on ? <Icon name="check" size={Z.smallIcon} color={colors.selText} strokeWidth={2.6} /> : null}
      </Pressable>; })}
    </Sheet>
    <Sheet visible={sheet === 'stop'} onClose={() => setSheet(null)} title="Stop your monthly donation?">
      <T variant="body" color={colors.meta}>{`Future gifts of ${formatRupees(gift.amount)} to ${gift.causeName} stop, and the AutoPay is cancelled. Past receipts stay in Receipts.`}</T>
      <View style={styles.sheetActions}>
        <Button label={busy ? 'Stopping…' : 'Stop the monthly donation'} disabled={busy} onPress={() => run(async () => { await stop(); })} />
        <Button kind="tertiary" label="Keep my gift" onPress={() => setSheet(null)} />
      </View>
    </Sheet>
  </Screen>;
}
const styles = StyleSheet.create({
  card: { marginHorizontal: S.gutter, marginTop: S.header }, cause: { marginTop: S.md }, gutter: { marginHorizontal: S.gutter },
  rows: { marginHorizontal: S.gutter, marginTop: S.cardGap }, amount: { flexDirection: 'row', alignItems: 'center', gap: S.sm },
  pick: { minHeight: Z.large, borderRadius: R.control, borderWidth: Z.controlBorder, paddingHorizontal: S.cardPad, paddingVertical: S.md, flexDirection: 'row', alignItems: 'center', gap: S.actionGap },
  sheetActions: { gap: S.actionGap, marginTop: S.md }, end: { height: S.sectionTop },
});
