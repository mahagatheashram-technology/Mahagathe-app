import { useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import {
  isLiveBackend, qualifyingSittingSec, sittingQualifies, usePlayerAudio, usePractice, usePracticeCount, useRecordPractice, useTodayPractice,
} from '@/data';
import { formatClock } from '@/features/sadhana/format';
import { usePracticePlayer } from '@/features/sadhana/usePracticePlayer';
import {
  BottomActions, Button, FocusHeader, PlayerLamp, ProgressBar, RoundButton, Screen, SkipButton, T,
} from '@/components/ui/v17';
import { Icon } from '@/components/ui/Icon';
import { v17Hall, v17Size as Z, v17Space as S } from '@/theme/tokens';
import { EARLY_END, SITTING_MINUTES } from './copy';

/**
 * The Player: pre-play (first three practices only), playing, paused, and the offline/audio-error state.
 * Always the indigo hall, in light and dark mode. Closing pauses.
 *
 * Release 1 (D02, PRA-03 / PRA-04): a sitting is about seven minutes of guided audio, then silent practice until
 * 15 minutes have actually been practised. Only then is today's lamp recorded; ending earlier records nothing.
 * Time counts only while playing, so skipping forward never shortens the sitting.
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
  const [confirmEnd, setConfirmEnd] = useState(false);
  const finishing = useRef(false);
  const requiredSec = qualifyingSittingSec();
  // Practised time: wall-clock seconds while guidance or the silent sitting is playing.
  const [practisedSec, setPractised] = useState(0); const practised = useRef(0);
  const [silentPhase, setSilentPhase] = useState(false); const [silentPlaying, setSilentPlaying] = useState(false);
  // Catalogue length drives the stand-in timer only; it is never shown (the length is still a Slot).
  const durationSec = practice?.durationSec || (!isLiveBackend ? today?.durationSec ?? 0 : 0);
  const player = usePracticePlayer({ durationSec, audioUrl: silent ? undefined : audio.url, allowTimer: silent || !isLiveBackend });
  const { play, pause, playing, finished } = player;
  const sitting = playing || silentPlaying;
  useEffect(() => {
    if (!sitting) return;
    let last = Date.now();
    const id = setInterval(() => { const now = Date.now(); practised.current += (now - last) / 1000; last = now; setPractised(practised.current); }, 250);
    return () => clearInterval(id);
  }, [sitting]);

  const close = useCallback(() => {
    pause(); setSilentPlaying(false);
    if (router.canGoBack()) router.back(); else router.replace('/practice');
  }, [pause, router]);
  const finish = useCallback(async () => {
    if (finishing.current) return;
    finishing.current = true; pause(); setSilentPlaying(false);
    // PRA-04: an incomplete sitting never lights a lamp.
    if (!sittingQualifies(practised.current, requiredSec)) { finishing.current = false; close(); return; }
    try { await record(); setSaveError(false); router.replace('/practice/done'); }
    catch { finishing.current = false; setSaveError(true); }
  }, [pause, record, router, requiredSec, close]);
  // The guidance has ended: finish if the sitting is long enough, else continue in silence.
  useEffect(() => {
    if (!started || !finished || silentPhase) return;
    const timer = setTimeout(() => {
      if (sittingQualifies(practised.current, requiredSec)) void finish(); else { setSilentPhase(true); setSilentPlaying(true); }
    }, 0);
    return () => clearTimeout(timer);
  }, [started, finished, finish, silentPhase, requiredSec]);
  useEffect(() => {
    if (silentPhase && sittingQualifies(practisedSec, requiredSec)) { const timer = setTimeout(() => { void finish(); }, 0); return () => clearTimeout(timer); }
  }, [silentPhase, practisedSec, requiredSec, finish]);

  const begin = useCallback(async () => {
    setStarted(true);
    if (silent) { setSilentPhase(true); setSilentPlaying(true); return; }
    if (audio.status === 'ready' || await audio.load()) play();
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
      <Button kind="secondary" label={`Sit in silence instead, ${SITTING_MINUTES} min`}
        onPress={() => { setSilent(true); setStarted(true); setSilentPhase(true); setSilentPlaying(true); }} />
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
        <T variant="body" tone="meta" style={styles.text}>About {SITTING_MINUTES} min: guidance, then silent practice</T>
        <T variant="body" tone="meta" style={styles.text}>{practice.description}</T>
        <View style={styles.preText}>
          {practice.preparation.map(line => <T key={line} variant="body" tone="meta" style={styles.text}>{line}</T>)}
        </View>
      </View>
    </Screen>;
  }

  const fraction = Math.min(1, practisedSec / requiredSec);
  const leftSec = Math.max(0, requiredSec - practisedSec);
  const paused = !sitting;
  const toggle = () => silentPhase ? setSilentPlaying(p => !p) : player.toggle();
  const end = () => { if (sittingQualifies(practised.current, requiredSec)) void finish(); else { pause(); setSilentPlaying(false); setConfirmEnd(true); } };
  return <Screen mode="hall" scroll={false} footer={<View style={styles.controls}>
    <ProgressBar fraction={fraction} label="Practice progress" />
    <View style={styles.times}><T variant="caption" tone="meta">{formatClock(practisedSec)}</T><T variant="caption" tone="meta">{formatClock(requiredSec)}</T></View>
    {confirmEnd ? <View style={styles.confirm}>
      <T variant="body" style={styles.centred}>{EARLY_END}</T>
      <Button onFeature label="Keep practising" onPress={() => { setConfirmEnd(false); toggle(); }} />
      <Button kind="tertiary" label="End without a lamp" onPress={close} />
    </View> : <>
      <View style={styles.buttons}>
        {silentPhase ? null : <SkipButton label="−15" accessibilityLabel="Back 15 seconds" onPress={() => player.skip(-15)} />}
        <RoundButton icon={sitting ? 'pause' : 'play'} label={sitting ? 'Pause' : 'Play'} onPress={toggle} />
        {silentPhase ? null : <SkipButton label="+15" accessibilityLabel="Forward 15 seconds" onPress={() => player.skip(15)} />}
      </View>
      {paused ? <Button kind="tertiary" size="small" label="End early" onPress={end} style={styles.end} /> : null}
    </>}
    {saveError ? <T variant="meta" accessibilityLiveRegion="polite" style={styles.centred}>We could not save your lamp. Please try again.</T> : null}
    <T variant="meta" style={styles.centred}>Closing pauses the practice.</T>
  </View>}>
    {head}
    <View style={styles.centre}>
      <PlayerLamp opacity={sitting ? 1 : .5} />
      <T variant="title" style={styles.title}>{practice.title}</T>
      <T variant="body" tone="meta" style={styles.text}>{paused ? 'Paused. Take your time; the practice waits for you.'
        : silentPhase ? `Silent practice. Rest in awareness. ${Math.ceil(leftSec / 60)} min to go.` : 'Let the eyes close. Sit upright and follow the guidance.'}</T>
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
  confirm: { gap: S.sm, marginTop: S.sm },
});
