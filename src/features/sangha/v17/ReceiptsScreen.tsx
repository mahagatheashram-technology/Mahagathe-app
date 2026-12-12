import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, CardRows, DetailHeader, ListRow, Screen, T } from '@/components/ui/v17';
import { useReceipts } from '@/data';
import { fonts, v17Sangha as G, v17Space as S } from '@/theme/tokens';
import { EIGHTY_G_CONFIRMED, formatRupees, receiptDate } from './format';
import { saveReceipts } from './receiptFile';
import { Foot, TitleBlock } from './parts';

/** S60: every donation made in the app, grouped by financial year (opened from Profile; Back says "You"). */
export function ReceiptsScreen() {
  const router = useRouter();
  const { groups, download } = useReceipts();
  const [message, setMessage] = useState('');
  const back = () => router.canGoBack() ? router.back() : router.replace('/profile');
  const get = async (id?: string) => { const r = await download(id); setMessage(r.ok && await saveReceipts(r.receipts) ? '' : 'We could not download the receipt. Please try again.'); };
  const first = groups[0];
  return <Screen place="none" footer={groups.length ? undefined : <Foot><Button label="Give dāna" onPress={() => router.push('/give')} /></Foot>}>
    <DetailHeader backLabel="You" onBack={back} />
    <TitleBlock wide title="Donation receipts" />
    {groups.length === 0 ? <T variant="body" style={styles.empty}>No gifts yet. Receipts for gifts made in the app will be kept here.</T> : null}
    {groups.map(g => <View key={g.label}>
      <T variant="meta" style={styles.year}>{`${g.label} · total ${formatRupees(g.total)}`}</T>
      <View style={styles.gutter}><CardRows>{g.items.map(r => <ListRow key={r.id} icon="receipt" title={r.title}
        meta={`${receiptDate(r.date)} · ${r.ref}${EIGHTY_G_CONFIRMED && r.has80G ? ' · 80G' : ''}`} accessibilityLabel={`${r.title}, ${formatRupees(r.amount)}, ${receiptDate(r.date)}. Download receipt`}
        right={<T variant="item">{formatRupees(r.amount)}</T>} onPress={() => get(r.id)} />)}</CardRows></View>
    </View>)}
    {first ? <View style={styles.all}><Button icon="receipt" kind="secondary" label={`Download all for ${first.label}`} onPress={() => get()} /></View> : null}
    {message ? <T variant="meta" accessibilityLiveRegion="polite" style={styles.note}>{message}</T> : null}
    {first && EIGHTY_G_CONFIRMED ? <T variant="meta" style={styles.note}>The 80G certificate for the year comes from the Foundation after 31 March.</T> : null}
    <View style={styles.end} />
  </Screen>;
}
const styles = StyleSheet.create({
  gutter: { marginHorizontal: S.gutter }, empty: { paddingHorizontal: G.copyGutter, paddingTop: S.sectionTop },
  year: { marginHorizontal: S.gutter, marginTop: S.actionTop, marginBottom: S.md, fontFamily: fonts.uiSemibold },
  all: { paddingHorizontal: S.gutter, paddingTop: S.header }, note: { paddingHorizontal: G.copyGutter, paddingTop: S.input },
  end: { height: S.actionBottom },
});
