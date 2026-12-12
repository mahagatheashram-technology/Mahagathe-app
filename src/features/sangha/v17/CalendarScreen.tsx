import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';

import { CardRows, DetailHeader, Screen, SectionTitle, T } from '@/components/ui/v17';
import { useCalendarItems, type ComingUpItem } from '@/data';
import { istDate } from '../format';
import { CalRow, TitleBlock } from './parts';
import { v17Space as S_ } from '@/theme/tokens';

/** Full calendar: actual upcoming gatherings, grouped by month, for information only (S-EVENT, S-REG). */
export function CalendarScreen() {
  const router = useRouter();
  const items = useCalendarItems(6);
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
  return <Screen place="sangha">
    <DetailHeader backLabel="Sangha" onBack={() => router.canGoBack() ? router.back() : router.replace('/(tabs)/sangha')} />
    <TitleBlock title="Full calendar" sub="Gatherings of the sangha. Times are in India time." />
    {months.length === 0 ? <View style={styles.gutter}><T variant="meta">New dates will appear here when they are announced.</T></View> : null}
    {months.map(m => <View key={m.key}>
      <SectionTitle>{m.label}</SectionTitle>
      <View style={styles.gutter}><CardRows>{m.items.map(item => <CalRow key={item.id} item={item}
        onPress={item.eventId ? () => router.push({ pathname: '/event/[id]', params: { id: item.eventId! } }) : undefined} />)}</CardRows></View>
    </View>)}
    <View style={styles.end} />
  </Screen>;
}
const styles = StyleSheet.create({ gutter: { marginHorizontal: S_.gutter }, end: { height: S_.sectionTop } });
