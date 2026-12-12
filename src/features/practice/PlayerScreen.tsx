import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  isLiveBackend, usePlayerAudio, usePractice, usePracticeCount, useRecordPractice, useTodayPractice,
} from '@/data';
import { formatClock } from '@/features/sadhana/format';
import { usePracticePlayer } from '@/features/sadhana/usePracticePlayer';
import {
  BottomActions, Button, FocusHeader, PlayerLamp, ProgressBar, RoundButton, Screen, Slot, SkipButton, SlotText, T,
} from '@/components/ui/v17';
import { Icon } from '@/components/ui/Icon';
import { v17Hall, v17Size as Z, v17Space as S } from '@/theme/tokens';

/**
 * The Player: pre-play (first three practices only), playing, paused, and the offline/audio-error state.
 * Always the indigo hall, in light and dark mode. Closing pauses.
 */
export default function PlayerScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const practice = usePractice(id);
  const today = useTodayPractice();
  const count = usePracticeCount();
  const record = useRecordPractice();
  const audio = usePlayerAudio(practice?.locked === false ? practice.id : undefined);
  const [silent, setSilent] = useState(false);
  const [started, setStarted] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const finishing = useRef(false);
  // Catalogue length drives the stand-in timer only; it is never shown (the length is still a Slot).
  const durationSec = practice?.durationSec || (!isLiveBackend ? today?.durationSec ?? 0 : 0);
  const player = usePracticePlayer({ durationSec, audioUrl: silent ? undefined : audio.url, allowTimer: silent || !isLiveBackend });
  const { play, pause, positionSec, playing, finished } = player;

  const close = useCallback(() => {
    pause();
    if (router.canGoBack()) router.back(); else router.replace('/practice');
  }, [pause, router]);
  const finish = useCallback(async () => {
    if (finishing.current) return;
    finishing.current = true; pause();
    try { await record(); setSaveError(false); router.replace('/practice/done'); }
    catch { finishing.current = false; setSaveError(true); }
  }, [pause, record, router]);
  useEffect(() => {
    if (!started || !finished) return;
    const timer = setTimeout(() => { void finish(); }, 0);
    return () => clearTimeout(timer);
  }, [started, finished, finish]);

  const begin = useCallback(async () => {
    setStarted(true);
    if (silent || audio.status === 'ready' || await audio.load()) play();
  }, [audio, play, silent]);
  const needsPre = !!count?.firstPractices;
  // After the first few practices the player opens already playing; the person chose Begin one screen earlier.
  const autostarted = useRef(false);
  useEffect(() => {
    if (!autostarted.current && count && !needsPre && practice?.locked === false) { autostarted.current = true; void begin(); }
  }, [count, needsPre, practice, begin]);

  const head = <FocusHeader left="close" onBack={close} subLabel={count ? `Today’s practice · lamp ${count.next}` : 'Today’s practice'} />;

  if (practice === undefined || count === undefined) return <Screen mode="hall" scroll={false}>{head}<View style={styles.centre} /></Screen>;
  if (practice === null || practice.locked) {
    return <Screen mode="hall" scroll={false} footer={<BottomActions>
      <Button onFeature label={practice ? 'See classes' : 'Back to Practice'} onPress={() => practice ? router.replace('/programme/dhyanodaya') : close()} />
    </BottomActions>}>
      {head}
      <View style={styles.centre}><PlayerLamp opacity={.5} /><T variant="title" style={styles.title}>{practice ? practice.title : 'Practice not found'}</T>
        <T variant="body" tone="meta" style={styles.text}>{practice ? 'Taught in person at Dhyanodaya. Opens here after your first class.' : 'We could not find this practice.'}</T></View>
    </Screen>;
  }

  const offline = !silent && audio.status === 'offline';
  if (offline) {
    return <Screen mode="hall" scroll={false} footer={<BottomActions>
      <Button onFeature icon="repeat" label="Try again" onPress={() => { void begin(); }} />
      <Button kind="secondary" disabled={durationSec <= 0} accessibilityLabel="Sit in silence instead"
        content={<SlotText variant="item" align="center" parts={['Sit in silence instead,', { slot: 'N' }, 'min']} />}
        onPress={() => { setSilent(true); setStarted(true); play(); }} />
    </BottomActions>}>
      {head}
      <View style={styles.centre}>
        <Icon name="alert" size={Z.player.alertIcon} color={v17Hall.meta} strokeWidth={1.5} />
        <T variant="title" style={styles.title}>The audio won’t load</T>
        <T variant="body" tone="meta" style={styles.text}>You seem to be offline. Today’s lamp is safe: it waits until you finish.</T>
      </View>
    </Screen>;
  }

  if (!started && needsPre) {
    return <Screen mode="hall" scroll={false} footer={<View style={styles.pre}>
      <RoundButton icon="play" label="Begin" size={Z.player.buttonFirst} onPress={() => { void begin(); }} />
      <T variant="item">Begin</T>
      <View style={styles.note}><Icon name="phone" size={Z.smallIcon - 2} color={v17Hall.meta} /><T variant="meta">Shown for your first few practices only.</T></View>
    </View>}>
      {head}
      <View style={styles.centre}>
        <PlayerLamp opacity={.7} />
        <T variant="title" style={styles.title}>{practice.title}</T>
        <SlotText variant="body" align="center" tone="meta" parts={['About', { slot: 'N' }, 'min']} />
        <T variant="body" tone="meta" style={styles.text}>{practice.description}</T>
        <View style={styles.preText}>
          {practice.preparation.map(line => <T key={line} variant="body" tone="meta" style={styles.text}>{line}</T>)}
        </View>
      </View>
    </Screen>;
  }

  const fraction = player.durationSec > 0 ? positionSec / player.durationSec : 0;
  return <Screen mode="hall" scroll={false} footer={<View style={styles.controls}>
    <ProgressBar fraction={fraction} label="Practice progress" />
    <View style={styles.times}><T variant="caption" tone="meta">{formatClock(positionSec)}</T><Slot label="length" /></View>
    <View style={styles.buttons}>
      <SkipButton label="−15" accessibilityLabel="Back 15 seconds" onPress={() => player.skip(-15)} />
      <RoundButton icon={playing ? 'pause' : 'play'} label={playing ? 'Pause' : 'Play'} onPress={() => player.toggle()} />
      <SkipButton label="+15" accessibilityLabel="Forward 15 seconds" onPress={() => player.skip(15)} />
    </View>
    {!playing ? <Button kind="tertiary" size="small" label="End early" onPress={() => { void finish(); }} style={styles.end} /> : null}
    {saveError ? <T variant="meta" accessibilityLiveRegion="polite" style={styles.centred}>We could not save your lamp. Please try again.</T> : null}
    <T variant="meta" style={styles.centred}>Closing pauses the practice.</T>
  </View>}>
    {head}
    <View style={styles.centre}>
      <PlayerLamp opacity={playing ? 1 : .5} />
      <T variant="title" style={styles.title}>{practice.title}</T>
      <T variant="body" tone="meta" style={styles.text}>{playing ? 'Let the eyes close. Sit upright and follow the guidance.' : 'Paused. Take your time; the practice waits for you.'}</T>
    </View>
  </Screen>;
}
const styles = StyleSheet.create({
  centre: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: S.gutter + S.md, gap: S.xs },
  title: { textAlign: 'center', marginTop: S.md },
  text: { textAlign: 'center' },
  preText: { marginTop: S.input, maxWidth: 300, gap: S.xs },
  pre: { alignItems: 'center', gap: S.lg, paddingHorizontal: S.gutter + S.md, paddingBottom: S.actionBottom },
  note: { flexDirection: 'row', alignItems: 'center', gap: S.sm },
  controls: { paddingHorizontal: S.gutter + S.md, paddingBottom: S.actionBottom, gap: S.xs },
  times: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  buttons: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Z.player.skip, marginTop: S.header },
  end: { alignSelf: 'center' },
  centred: { textAlign: 'center', marginTop: S.input },
});
