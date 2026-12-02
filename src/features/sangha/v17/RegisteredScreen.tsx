import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { Linking, Share, StyleSheet, View } from 'react-native';

import { Button, CardRows, FactRow, FocusHeader, Screen, Sheet, T } from '@/components/ui/v17';
import { useEvents, useRegistration } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Space as S } from '@/theme/tokens';
import { calendarUrl, longDate, peopleText } from './format';
import { CloseCircle, DirectionsLine, DoneHead, Fact, Foot } from './parts';

/** Confirmation: "You're going", with calendar, invite and cancel (CancelPlace sheet). */
export function RegisteredScreen({ id }: { id: string }) {
  const router = useRouter();
  const { colors } = useTheme();
  const events = useEvents();
  const event = events?.find(e => e.id === id) ?? null;
  const registration = useRegistration(id);
  const [cancelling, setCancelling] = useState(false);
  const [busy, setBusy] = useState(false);
  const toEvent = () => router.replace({ pathname: '/event/[id]', params: { id } });
  if (registration.status !== 'going' || !event) return <Redirect href={{ pathname: '/event/[id]', params: { id } }} />;
  const summary = `${event.title}, for ${peopleText(registration.party)}`;
  const cancel = async () => { setBusy(true); try { await registration.cancel(); setCancelling(false); toEvent(); } finally { setBusy(false); } };
  return <Screen place="sangha" footer={<Foot>
    <Button icon="calendar" label="Add to calendar" onPress={() => Linking.openURL(calendarUrl({ title: event.title, startsAt: event.startsAt, location: event.place, details: summary }))} />
    <Button icon="share" kind="secondary" label="Invite a friend" onPress={() => Share.share({ message: `Join me at ${event.title}, ${longDate(event.startsAt)}, ${event.place}.` })} />
    <Button kind="tertiary" tone="dim" label="Can’t make it? Cancel my place" onPress={() => setCancelling(true)} />
  </Foot>}>
    <FocusHeader left="none" right={<CloseCircle onPress={() => router.canGoBack() ? router.back() : toEvent()} />} />
    <DoneHead title="You’re going" sub={summary} />
    <View style={styles.facts}>
      <CardRows>
        <Fact icon="calendar" title={longDate(event.startsAt)} parts={[{ slot: 'start' }, ' to ', { slot: 'end' }]} />
        <FactRow icon="pin" title={event.place} body={<DirectionsLine />} />
        <Fact icon="bell" title="We’ll remind you the day before" parts={['Change this in Profile.']} />
      </CardRows>
    </View>
    <Sheet visible={cancelling} onClose={() => setCancelling(false)} title="Cancel your place?">
      <T variant="body" color={colors.meta}>{`${summary}. Your places go back to the ashram for others. You can register again while places are open.`}</T>
      <View style={styles.sheetActions}>
        <Button label={busy ? 'Cancelling…' : 'Cancel my place'} disabled={busy} onPress={cancel} />
        <Button kind="tertiary" label="Keep my place" onPress={() => setCancelling(false)} />
      </View>
    </Sheet>
  </Screen>;
}
const styles = StyleSheet.create({ facts: { marginHorizontal: S.gutter, marginTop: S.sectionTop - S.sm }, sheetActions: { gap: S.actionGap, marginTop: S.md } });
