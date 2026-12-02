import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button, CardRows, HeroHeader, Screen, Skeleton, Slot, DetailHeader } from '@/components/ui/v17';
import { photos, useEvents, useRegistration } from '@/data';
import { v17Space as S } from '@/theme/tokens';
import { longDate, shortDate, withoutYear } from './format';
import { Fact, Foot, MapTile, TitleBlock } from './parts';

/** One gathering: photo, facts (placeholders until the team supplies them), map and a Register button. */
export function EventScreen({ id }: { id: string }) {
  const router = useRouter();
  const events = useEvents();
  const event = events?.find(e => e.id === id) ?? null;
  const registration = useRegistration(id);
  const back = () => router.canGoBack() ? router.back() : router.replace('/(tabs)/sangha');
  if (events === undefined) return <Screen place="sangha"><DetailHeader backLabel="Sangha" onBack={back} /><View style={styles.pad}><Skeleton /><Skeleton width="65%" /></View></Screen>;
  if (!event) return <Screen place="sangha" footer={<Foot><Button label="Back to Sangha" kind="secondary" onPress={back} /></Foot>}>
    <DetailHeader backLabel="Sangha" onBack={back} />
    <TitleBlock title="This gathering has ended" sub="New dates will appear in the calendar when they are announced." />
  </Screen>;
  const short = withoutYear(event.title);
  const going = registration.status === 'going';
  return <Screen place="sangha" edgeToEdgeTop footer={<Foot note={going ? undefined : 'Takes about a minute.'}>
    {going
      ? <Button label="You’re going · see your place" icon="check" onPress={() => router.push({ pathname: '/event/[id]/registered', params: { id } })} />
      : <Button label={`Register for ${short}`} onPress={() => router.push({ pathname: '/event/[id]/register', params: { id } })} />}
  </Foot>}>
    <HeroHeader source={event.imageKey ? photos[event.imageKey] : undefined} slot={{ caption: `Photo · ${event.title}`, icon: 'landscape' }} backLabel="Sangha" onBack={back} accessibilityLabel={event.title} />
    <TitleBlock title={event.title} eyebrow={longDate(event.startsAt)} sub={<Slot label={`one or two lines on what ${short} is, from the team`} style={styles.slot} />} />
    <View style={styles.facts}>
      <CardRows>
        <Fact icon="clock" title="When" parts={[`${shortDate(event.startsAt)}, `, { slot: 'start' }, ' to ', { slot: 'end' }]} />
        <Fact icon="pin" title="Where" parts={[`${event.place}, `, { slot: 'city' }]} />
        <Fact icon="rupee" title="Cost" parts={[{ slot: 'free or fee' }, ' · ', { slot: 'places left' }]} />
        <Fact icon="child" title="Children" parts={[{ slot: 'children welcome? ages' }]} />
        <Fact icon="info" title="What to expect" parts={[{ slot: 'programme for the day, from the team' }]} />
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
