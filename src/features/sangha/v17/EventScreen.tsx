import { useRouter } from 'expo-router';
import { Share, StyleSheet, View } from 'react-native';

import { Button, CardRows, HeroHeader, Screen, Skeleton, Slot, DetailHeader } from '@/components/ui/v17';
import { photos, useEvents, type EventItem } from '@/data';
import { v17Space as S } from '@/theme/tokens';
import { longDate, shortDate } from './format';
import { Fact, Foot, MapTile, TitleBlock } from './parts';

/**
 * One gathering, for information only (S43, S-REG): title, date, time, venue, description and photo.
 * No registration or RSVP. "Share event" is new copy for review (S43.03).
 */
export function EventScreen({ id }: { id: string }) {
  const router = useRouter();
  const events = useEvents();
  const event = events?.find(e => e.id === id) ?? null;
  const back = () => router.canGoBack() ? router.back() : router.replace('/(tabs)/sangha');
  if (events === undefined) return <Screen place="sangha"><DetailHeader backLabel="Sangha" onBack={back} /><View style={styles.pad}><Skeleton /><Skeleton width="65%" /></View></Screen>;
  if (!event) return <Screen place="sangha" footer={<Foot><Button label="Back to Sangha" kind="secondary" onPress={back} /></Foot>}>
    <DetailHeader backLabel="Sangha" onBack={back} />
    <TitleBlock title="This gathering isn’t scheduled" sub="Upcoming gatherings appear on the Sangha tab when they are announced." />
  </Screen>;
  const share = async () => { try { await Share.share({ message: `${event.title}\n${longDate(event.startsAt)}, ${event.timeLabel}\n${event.place}` }); } catch { /* Share dismissed or unavailable. */ } };
  return <Screen place="sangha" edgeToEdgeTop footer={<Foot><Button kind="secondary" icon="share" label="Share event" onPress={share} /></Foot>}>
    <HeroHeader source={event.imageKey ? photos[event.imageKey] : undefined} slot={{ caption: `Photo · ${event.title}`, icon: 'landscape' }} backLabel="Sangha" onBack={back} accessibilityLabel={event.title} />
    <TitleBlock title={event.title} eyebrow={longDate(event.startsAt)} sub={(event as EventItem).description ?? <Slot label="a short description, from the team" style={styles.slot} />} />
    <View style={styles.facts}>
      <CardRows>
        <Fact icon="clock" title="When" parts={[`${shortDate(event.startsAt)}, ${event.timeLabel}`]} />
        <Fact icon="pin" title="Where" parts={[event.place]} />
      </CardRows>
    </View>
    <MapTile />
    <View style={styles.end} />
  </Screen>;
}
const styles = StyleSheet.create({
  pad: { padding: S.gutter, gap: S.cardGap }, slot: { marginTop: S.sm },
  facts: { marginHorizontal: S.gutter, marginTop: S.header + S.xs }, end: { height: S.sectionTop },
});
