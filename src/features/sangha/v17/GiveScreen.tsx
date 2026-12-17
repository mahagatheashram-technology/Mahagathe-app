import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Button, Card, CardRows, DetailHeader, Input, ListRow, OptionGrid, Screen, SectionTitle, Sheet, T, Toggle } from '@/components/ui/v17';
import { isLiveBackend, photos, useDonationOptions, useGive, type PhotoKey } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Radii as R, v17Sangha as G, v17Size as Z, v17Space as S } from '@/theme/tokens';
import { formatRupees, giftDay, ordinal, EIGHTY_G_CONFIRMED, MONTHLY_GIVING_OPEN } from './format';
import { Field, Foot, TitleBlock } from './parts';
import { UpiSheet } from './UpiSheet';
import { useAccountGate } from './useAccountGate';

const PAN = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
/** R2-DAN-01: direct entry to Dāna preselects the general Trust cause. */
const DEFAULT_CAUSE = 'most-needed';

/** Give dāna: where it goes, how much, once or monthly, optional 80G receipt, then the UPI hand-off. */
export function GiveScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const { purpose, upi: reopen } = useLocalSearchParams<{ purpose?: string; upi?: string }>();
  const options = useDonationOptions();
  const { give, lastInput } = useGive();
  const gate = useAccountGate();
  const causes = useMemo(() => options?.purposes ?? [], [options]);
  const presets = useMemo(() => options?.presets ?? [], [options]);
  // R2-DAN-01: a Seva Donate button passes its initiative; direct entry gets the Trust's general cause. Only a retry
  // of the same gift (`upi`) keeps the last cause. Derived rather than fixed at first render, so a live cause list that
  // arrives later still gets the right default. The Bandhu can change it.
  const [picked, setCauseId] = useState<string | null>(null);
  const preferred = purpose ?? (reopen ? lastInput?.causeId : undefined) ?? DEFAULT_CAUSE;
  const causeId = picked ?? causes.find(c => c.id === preferred)?.id ?? causes.find(c => c.id === DEFAULT_CAUSE)?.id ?? causes[0]?.id ?? '';
  const [choice, setChoice] = useState<string | undefined>(() => lastInput ? (presets.includes(lastInput.amount) ? String(lastInput.amount) : 'other') : presets.length ? undefined : 'other');
  const [other, setOther] = useState(() => lastInput && !presets.includes(lastInput.amount) ? String(lastInput.amount) : '');
  const [repeat, setRepeat] = useState(lastInput?.repeat ?? false);
  const [want80G, setWant80G] = useState(EIGHTY_G_CONFIRMED && !!lastInput?.pan);
  const [pan, setPan] = useState(lastInput?.pan ?? '');
  const [picking, setPicking] = useState(false);
  const [sheet, setSheet] = useState(!isLiveBackend && reopen === '1' && !!lastInput);
  const [abroad, setAbroad] = useState(false);
  const [busy, setBusy] = useState(false);
  const cause = causes.find(c => c.id === causeId);
  const amount = choice === 'other' ? Number(other) || 0 : Number(choice) || 0;
  const cleanPan = pan.trim().toUpperCase();
  const panOk = !want80G || PAN.test(cleanPan);
  const monthlyClosed = repeat && !MONTHLY_GIVING_OPEN;
  const label = monthlyClosed ? 'Monthly giving is coming soon' : amount < 1 ? 'Enter your contribution amount' : !panOk ? 'Enter your PAN to continue' : 'Donate';
  const ready = !monthlyClosed && amount >= 1 && panOk;
  const [error, setError] = useState('');
  const photoKey = (cause && cause.id in photos ? cause.id : 'abhyudaya') as PhotoKey;
  const summary = `${formatRupees(amount)}${repeat ? ' every month' : ''} to ${cause?.name ?? ''}`;
  const amounts = useMemo(() => [...presets.slice(0, 3).map(n => ({ value: String(n), label: formatRupees(n) })), { value: 'other', label: 'Other' }], [presets]);
  const back = () => router.canGoBack() ? router.back() : router.replace('/(tabs)/sangha');

  const pay = async (app: string, fail = false) => {
    if (busy) return;
    setBusy(true);
    try {
      const outcome = await give({ amount, causeId, repeat, pan: want80G ? cleanPan : undefined, app }, { fail });
      setSheet(false);
      // Replace, so Back from the result goes to wherever Give was opened.
      router.replace({ pathname: '/give/result', params: { id: outcome.id } });
    } finally { setBusy(false); }
  };
  // Live: one-time gifts go straight to Razorpay's page (UPI, cards, netbanking). Mock: the demo UPI sheet.
  const checkout = async () => {
    if (busy) return; setBusy(true); setError('');
    try {
      const outcome = await give({ amount, causeId, repeat: false, pan: want80G ? cleanPan : undefined });
      router.replace({ pathname: '/give/result', params: { id: outcome.id } });
    } catch (e) { setError(e instanceof Error && e.message ? e.message : 'We could not start the payment. Please try again.'); }
    finally { setBusy(false); }
  };
  const start = () => { if (!ready) return; if (repeat && !gate()) return; if (isLiveBackend) void checkout(); else setSheet(true); };

  return <Screen place="sangha" footer={<Foot note={isLiveBackend ? 'Paid securely through Razorpay: UPI, cards or netbanking.' : 'Paid securely through your UPI app.'}>
    {error ? <T variant="meta" accessibilityRole="alert" color={colors.redText} style={styles.error}>{error}</T> : null}
    <Button label={busy ? 'Opening payment…' : label} disabled={!ready || busy} onPress={start} />
    <Button kind="tertiary" tone="dim" icon="globe" label="Giving from outside India" onPress={() => setAbroad(true)} />
  </Foot>}>
    <DetailHeader backLabel="Sangha" onBack={back} />
    <TitleBlock wide title="Dāna" sub="Express your gratitude through giving. Participate in Mahagathe's efforts to create a caring and compassionate environment." />
    <Card style={styles.cause}>
      <View style={styles.causeRow}>
        <Image source={photos[photoKey]} accessibilityIgnoresInvertColors resizeMode="cover" style={styles.thumb} />
        <View style={styles.flex}><T variant="meta">Your gift goes to</T><T variant="item">{cause ? `${cause.name}, ${cause.tagline.charAt(0).toLowerCase()}${cause.tagline.slice(1)}` : ''}</T></View>
        <Button kind="tertiary" size="small" label="Change" accessibilityLabel="Change where your gift goes" style={styles.change} onPress={() => setPicking(true)} />
      </View>
    </Card>
    <View style={[styles.gutter, styles.freq]}>
      <OptionGrid centered accessibilityLabel="Frequency" options={[{ value: 'once', label: 'One-time donation' }, { value: 'monthly', label: 'Monthly donation' }]} value={repeat ? 'monthly' : 'once'} onChange={v => setRepeat(v === 'monthly')} />
      {repeat ? <T variant="meta" style={styles.freqNote}>{MONTHLY_GIVING_OPEN ? `On the ${ordinal(giftDay())}, by UPI AutoPay. Stop any time in Profile.` : 'Monthly giving is coming soon. You can give once today.'}</T> : null}
    </View>
    <SectionTitle style={styles.askTop}>Enter your contribution amount</SectionTitle>
    <View style={styles.gutter}>
      {presets.length ? <OptionGrid centered accessibilityLabel="Amount" options={amounts} value={choice} onChange={setChoice} /> : null}
      {choice === 'other' ? <Field label="Amount in rupees" style={presets.length ? styles.other : undefined}><Input value={other} onChangeText={t => setOther(t.replace(/\D/g, '').slice(0, 7))} keyboardType="number-pad" placeholder="₹" accessibilityLabel="Amount in rupees" /></Field> : null}
    </View>
    {EIGHTY_G_CONFIRMED ? <View style={styles.toggles}>
      <CardRows>
        <View>
          <ListRow icon="receipt" title="80G tax receipt" meta={want80G ? undefined : 'We’ll ask for your PAN.'} right={<Toggle value={want80G} onValueChange={setWant80G} accessibilityLabel="80G tax receipt" />} />
          {want80G ? <View style={styles.pan}><Field label="PAN"><Input value={pan} onChangeText={t => setPan(t.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10))} autoCapitalize="characters" autoCorrect={false} placeholder="ABCDE1234F" accessibilityLabel="PAN" /></Field>
            {pan.length === 10 && !panOk ? <T variant="caption" color={colors.redText}>That doesn’t look like a PAN. It has five letters, four digits and a letter.</T> : null}</View> : null}
        </View>
      </CardRows>
    </View> : null}
    <View style={styles.end} />

    <UpiSheet visible={sheet} onClose={() => setSheet(false)} busy={busy} onPick={app => pay(app)} onFail={() => pay('preview', true)} summary={summary}
      intro={repeat ? 'Your app will ask you to approve a monthly AutoPay. Come back here when it’s done.' : 'Your app will ask you to approve the payment. Come back here when it’s done.'} />
    <Sheet visible={picking} onClose={() => setPicking(false)} title="Where should it go?">
      {causes.map(c => <Pressable key={c.id} accessibilityRole="radio" accessibilityState={{ selected: c.id === causeId, checked: c.id === causeId }} accessibilityLabel={`${c.name}, ${c.tagline}`}
        onPress={() => { setCauseId(c.id); setPicking(false); }} style={[styles.pick, { borderColor: c.id === causeId ? colors.selBorder : colors.optionBorder, backgroundColor: c.id === causeId ? colors.selFill : colors.card }]}>
        <View style={styles.flex}><T variant="item" color={c.id === causeId ? colors.selText : colors.text}>{c.name}</T><T variant="meta" color={c.id === causeId ? colors.selText : colors.meta}>{c.tagline}</T></View>
        {c.id === causeId ? <Icon name="check" size={Z.smallIcon} color={colors.selText} strokeWidth={2.6} /> : null}
      </Pressable>)}
    </Sheet>
    <Sheet visible={abroad} onClose={() => setAbroad(false)} title="Giving from outside India">
      <T variant="body" color={colors.meta}>Indian rupees only for now. The Trust can accept gifts from abroad once its FCRA registration is in place.</T>
      <Button kind="secondary" label="Close" onPress={() => setAbroad(false)} />
    </Sheet>
  </Screen>;
}
const styles = StyleSheet.create({
  gutter: { marginHorizontal: S.gutter }, flex: { flex: 1, minWidth: 0 },
  cause: { marginHorizontal: S.gutter, marginTop: S.header }, causeRow: { flexDirection: 'row', alignItems: 'center', gap: S.input },
  thumb: { width: G.thumbWidth, height: G.thumb, borderRadius: R.control },
  freq: { marginTop: S.header }, freqNote: { marginTop: S.input }, error: { textAlign: 'center' },
  askTop: { marginTop: S.sectionTop - S.xs }, other: { marginTop: S.cardGap },
  toggles: { marginHorizontal: S.gutter, marginTop: S.header }, change: { paddingHorizontal: 0 }, pan: { paddingLeft: S.cardPad + Z.lead + S.cardGap, paddingRight: S.cardPad, paddingBottom: S.input, gap: S.sm },
  pick: { minHeight: Z.large, borderRadius: R.control, borderWidth: Z.controlBorder, paddingHorizontal: S.cardPad, paddingVertical: S.md, flexDirection: 'row', alignItems: 'center', gap: S.actionGap },
  end: { height: S.sectionTop },
});
