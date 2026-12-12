import { useRouter } from 'expo-router';
import { useCallback } from 'react';
import { StyleSheet, View } from 'react-native';

import { useVakyam } from '@/data';
import { formatClock } from '@/features/sadhana/format';
import { usePracticePlayer } from '@/features/sadhana/usePracticePlayer';
import { BottomActions, Button, FocusHeader, PlayerLamp, ProgressBar, RoundButton, Screen, T } from '@/components/ui/v17';
import { v17Space as S } from '@/theme/tokens';

/** Approved copy S37.04 / S17.07. */
export const MANANAM_GUIDANCE = 'Contemplate the Vākyam. Observe your thoughts and actions in the light of its understanding.';
/** Approved copy S37.06. */
export const MANANAM_LAMP_NOTE = 'Guru Vākyam Mananam remains a separate practice and does not count towards the Mandala.';
export const mananamLabel = (minutes?: number) => minutes ? `Practise Mananam · ${minutes} min` : 'Practise Mananam';

/**
 * `/mananam/[id]`: Guru Vākyam Mananam, a silent timer of the Vākyam's practice minutes (S37.07).
 * D7 (confirmed): it is a separate practice. It never records a sitting or lights a Mandala lamp.
 */
export function MananamScreen({ vakyamId }: { vakyamId: string }) {
  const router = useRouter();
  const vakyam = useVakyam(vakyamId);
  const minutes = vakyam?.practiceMinutes ?? 0;
  const player = usePracticePlayer({ durationSec: minutes * 60, allowTimer: true });
  const { pause, playing, positionSec, finished } = player;
  const close = useCallback(() => {
    pause();
    if (router.canGoBack()) router.back(); else router.replace(`/vakyam/${vakyamId}`);
  }, [pause, router, vakyamId]);
  const head = <FocusHeader left="close" onBack={close} subLabel="Guru Vākyam Mananam" />;

  if (!vakyam) return <Screen mode="hall" scroll={false}>{head}<View style={styles.centre}>
    <T variant="body" tone="meta" style={styles.text}>{vakyam === undefined ? 'Loading…' : 'This Vākyam is not available yet.'}</T>
  </View></Screen>;
  if (!minutes) return <Screen mode="hall" scroll={false} footer={<BottomActions><Button onFeature label="Back to the Vākyam" onPress={close} /></BottomActions>}>
    {head}<View style={styles.centre}><T variant="body" tone="meta" style={styles.text}>The Mananam time for this Vākyam has not been set yet.</T></View>
  </Screen>;

  const remaining = Math.max(0, minutes * 60 - positionSec);
  const started = positionSec > 0 || playing;
  return <Screen mode="hall" scroll={false} footer={<View style={styles.controls}>
    {finished ? <Button onFeature label="Done" onPress={close} /> : <>
      <ProgressBar fraction={positionSec / (minutes * 60)} label="Mananam progress" />
      <View style={styles.buttons}>
        <RoundButton icon={playing ? 'pause' : 'play'} label={playing ? 'Pause' : started ? 'Continue' : 'Begin'} onPress={() => player.toggle()} />
      </View>
      {started && !playing ? <Button kind="tertiary" size="small" label="Start again" onPress={() => player.seekTo(0)} /> : null}
    </>}
    <T variant="meta" style={styles.text}>{MANANAM_LAMP_NOTE}</T>
  </View>}>
    {head}
    <View style={styles.centre}>
      <PlayerLamp opacity={playing ? 1 : .5} />
      <T variant="quote" style={styles.text}>“{vakyam.text}”</T>
      <T variant="body" tone="meta" style={styles.text}>{MANANAM_GUIDANCE}</T>
      <T variant="title" accessibilityLabel={finished ? 'Mananam time complete' : `${formatClock(remaining)} remaining`} style={styles.clock}>
        {finished ? 'Your Mananam time is complete.' : formatClock(remaining)}
      </T>
    </View>
  </Screen>;
}
const styles = StyleSheet.create({
  centre: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: S.gutter + S.md, gap: S.md },
  text: { textAlign: 'center' },
  clock: { textAlign: 'center', marginTop: S.md },
  controls: { gap: S.lg, paddingHorizontal: S.gutter + S.md, paddingBottom: S.actionBottom },
  buttons: { alignItems: 'center' },
});
