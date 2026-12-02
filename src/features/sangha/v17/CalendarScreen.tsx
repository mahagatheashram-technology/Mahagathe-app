import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { CardRows, DetailHeader, Screen, SectionTitle, T } from '@/components/ui/v17';
import { useCalendarItems, useClassGoing, type ComingUpItem } from '@/data';
import { istDate } from '../format';
import { CalRow, ClassGoingSheet, TitleBlock } from './parts';
import { useAccountGate } from './useAccountGate';
import { v17Space as S_ } from '@/theme/tokens';

/** Full calendar: everything coming up in the sangha, grouped by month. Times are India time. */
export function CalendarScreen() {
  const router = useRouter();
  const items = useCalendarItems(6);
  const gate = useAccountGate();
  const going = useClassGoing();
  const [sheet, setSheet] = useState<ComingUpItem | null>(null);
  const months = useMemo(() => {
    const groups: { key: string; label: string; items: ComingUpItem[] }[] = [];
    for (const item of items) {
      const d = istDate(item.startsAt);
      let g = groups.find(x => x.key === d.monthKey);
      if (!g) groups.push(g = { key: d.monthKey, label: `${d.monthLong} ${d.year}`, items: [] });
      g.items.push(item);
    }
    return groups;
  }, [items]);
  const coming = async (item: ComingUpItem) => { if (!gate()) return; await going.set(item.id, true); setSheet({ ...item, going: true }); };
  const cancel = async (item: ComingUpItem) => { setSheet(null); await going.set(item.id, false); };
  return <Screen place="sangha">
    <DetailHeader backLabel="Sangha" onBack={() => router.canGoBack() ? router.back() : router.replace('/(tabs)/sangha')} />
    <TitleBlock title="Full calendar" sub="Gatherings of the sangha. Register to keep your place. Times are in India time." />
    {months.length === 0 ? <View style={styles.gutter}><T variant="meta">New dates will appear here when they are announced.</T></View> : null}
    {months.map(m => <View key={m.key}>
      <SectionTitle>{m.label}</SectionTitle>
      <View style={styles.gutter}><CardRows>{m.items.map(item => <CalRow key={item.id} item={item}
        onPress={() => item.kind === 'event' && item.eventId ? router.push({ pathname: '/event/[id]', params: { id: item.eventId } }) : setSheet(item)}
        onComing={item.kind === 'class' ? () => coming(item) : undefined} />)}</CardRows></View>
    </View>)}
    <View style={styles.end} />
    <ClassGoingSheet item={sheet} onClose={() => setSheet(null)} onCancel={cancel} />
  </Screen>;
}
const styles = StyleSheet.create({ gutter: { marginHorizontal: S_.gutter }, end: { height: S_.sectionTop } });
