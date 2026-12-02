import { Redirect, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { useChecklist, usePracticeCount, useTodayPractice } from '@/data';
import { BottomActions, Button, CardRows, CheckRow, FocusHeader, Screen, T } from '@/components/ui/v17';
import { v17Space as S } from '@/theme/tokens';

/** "Before you sit": tick each item, then go on. Skippable; "Skip next time" is stored on the device. */
export default function ChecklistScreen() {
  const router = useRouter();
  const { ready, items, skipNextTime, setSkipNextTime } = useChecklist();
  const count = usePracticeCount();
  const practice = useTodayPractice();
  const [ticked, setTicked] = useState<readonly string[]>([]);
  // Decide once, on arrival, so tapping "Skip next time" here does not also trigger the redirect.
  const [skippedOnArrival, setSkippedOnArrival] = useState<boolean | null>(null);
  if (ready && skippedOnArrival === null) setSkippedOnArrival(skipNextTime);
  const player = practice ? `/player/${practice.id}` as const : '/practice' as const;
  if (!ready || skippedOnArrival === null) return <Screen place="practice" scroll={false}>{null}</Screen>;
  if (skippedOnArrival) return <Redirect href={player} />;
  const done = items.filter(item => ticked.includes(item.id)).length;
  const toggle = (id: string) => setTicked(list => list.includes(id) ? list.filter(x => x !== id) : [...list, id]);
  const go = () => router.replace(player);
  return <Screen place="practice" footer={<BottomActions note={`${done} of ${items.length} done`}>
    <Button label="Continue" disabled={done < items.length || !practice} onPress={go} />
    <Button kind="tertiary" label="I know these. Skip next time" disabled={!practice} onPress={() => { setSkipNextTime(true); go(); }} />
  </BottomActions>}>
    <FocusHeader left="close" subLabel={count ? `Today’s practice · lamp ${count.next}` : 'Today’s practice'} onBack={() => router.canGoBack() ? router.back() : router.replace('/practice')} />
    <View style={styles.title}>
      <T variant="title">Before you sit</T>
      <T variant="body" tone="meta">Tick each one when it’s done.</T>
    </View>
    <CardRows style={styles.list}>
      {items.map((item, i) => <CheckRow key={item.id} label={item.text} slot={`item ${i + 1} · from the teachers`} checked={ticked.includes(item.id)} onPress={() => toggle(item.id)} />)}
    </CardRows>
  </Screen>;
}
const styles = StyleSheet.create({
  title: { paddingHorizontal: S.gutter, paddingTop: S.actionTop, gap: S.xs },
  list: { marginHorizontal: S.gutter, marginTop: S.sectionTop - S.header },
});
