import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useRef, useState, type ComponentRef } from 'react';
import { Platform, Share, StyleSheet, View, useWindowDimensions } from 'react-native';
import { captureRef, releaseCapture } from 'react-native-view-shot';

import { GunaRope } from './GunaRope';
import { GunaShareCard } from './GunaShareCard';
import { gunaMark, gunaMeaning, gunaReassurance, gunaTitle } from './copy';
import { Icon } from '@/components/ui/Icon';
import { BottomActions, Button, Card, CircleButton, DetailHeader, FocusHeader, Screen, Sheet, T } from '@/components/ui/v17';
import { PLAY_STORE_URL, formatDay, retakeGunometer, useGunaFullResult } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17GunaText, v17Size as Z, v17Space as S, v17Wisdom as W } from '@/theme/tokens';

/** `/gunometer/result`: first run ends in "Continue to Home"; `?from=profile|wisdom` is the returning view. */
export function GunaResult() {
  const router = useRouter(); const { from } = useLocalSearchParams<{ from?: string }>(); const { width } = useWindowDimensions();
  const { colors, mode } = useTheme(); const result = useGunaFullResult();
  const [retake, setRetake] = useState(false); const [sharing, setSharing] = useState(false); const [message, setMessage] = useState<string | null>(null);
  const card = useRef<ComponentRef<typeof View>>(null); const lock = useRef(false);
  if (result === undefined) return <Screen place="wisdom"><DetailHeader backLabel="Back" onBack={() => router.back()} /><T variant="body" style={styles.loading}>Loading…</T></Screen>;
  if (!result) return <Redirect href="/gunometer/intro" />;
  const returning = from === 'profile' || from === 'wisdom';
  const strand = v17GunaText[mode][result.dominant]; const { meaning, shows } = gunaMeaning(result.dominant);
  const share = async () => {
    if (lock.current) return; lock.current = true; setSharing(true); setMessage(null);
    let uri: string | undefined;
    try {
      if (Platform.OS !== 'web' && await Sharing.isAvailableAsync()) {
        uri = await captureRef(card, { format: 'png', quality: 1, result: 'tmpfile' });
        await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: 'Share your guna' });
      } else {
        // Browsers cannot hand an image to a share sheet here: share the words instead.
        await Share.share({ title: 'My guna', message: `My guna, from the Gunometer: ${gunaTitle(result.dominant)} (${gunaMark[result.dominant]}). Find yours in the Mahagathe app: ${PLAY_STORE_URL}` });
      }
    } catch { setMessage('Sharing is not available here. Try again from the app on your phone.'); }
    finally { if (uri) releaseCapture(uri); lock.current = false; setSharing(false); }
  };
  const again = () => { retakeGunometer(); setRetake(false); router.push(returning ? `/gunometer/quiz?from=${from}` : '/gunometer/quiz'); };
  return <Screen place="wisdom" footer={<BottomActions>
    {returning ? <>
      <Button kind="secondary" icon="share" label="Share my guna" disabled={sharing} onPress={share} />
      <Button kind="tertiary" label="Take it again" onPress={() => setRetake(true)} style={styles.centre} />
    </> : <>
      <Button label="Continue to Home" onPress={() => router.replace('/(tabs)')} />
      <View style={styles.pair}>
        <Button kind="tertiary" icon="share" label="Share my guna" disabled={sharing} onPress={share} />
        <Button kind="tertiary" label="Take it again" onPress={() => setRetake(true)} />
      </View>
    </>}
  </BottomActions>}>
    {returning ? <DetailHeader backLabel={from === 'profile' ? 'You' : 'Wisdom'} onBack={() => router.canGoBack() ? router.back() : router.replace(from === 'profile' ? '/profile' : '/(tabs)/wisdom')} />
      : <FocusHeader left="none" right={<CloseHome />} />}
    <View style={styles.head}>
      <T variant="meta" style={{ fontFamily: fonts.uiSemibold }}>Your Gunometer, {formatDay(result.takenAt)}</T>
      <T variant="body" style={styles.lead}>The strand that leads in you</T>
      <View style={styles.name}>
        <T variant="display" color={strand} style={{ fontSize: W.gunaDisplay, lineHeight: W.gunaDisplay * 1.1 }}>{gunaTitle(result.dominant)}</T>
        <T variant="devanagari" color={strand} style={{ fontSize: W.devanagariGuna, lineHeight: W.devanagariGuna, opacity: .8 }}>{gunaMark[result.dominant]}</T>
      </View>
    </View>
    <View style={styles.rope}><GunaRope percents={result.percents} width={width - 2 * W.textPad} /></View>
    <View style={styles.private}><Icon name="shieldCheck" size={Z.icon - 2} color={colors.meta} strokeWidth={1.8} /><T variant="meta" style={{ fontSize: Z.smallText }}>Private. Only you can see this.</T></View>
    <View style={styles.card}><Card>
      <T variant="section">What this means</T>
      <T variant="body" style={styles.meaning}>{meaning}</T>
      <T variant="item" style={styles.shows}>How it shows up</T>
      {shows.map(line => <View key={line} style={styles.bullet}><T variant="body">•</T><T variant="body" style={{ flex: 1 }}>{line}</T></View>)}
    </Card></View>
    <T variant="meta" style={styles.reassure}>{gunaReassurance}</T>
    {/* R2-GUN-02: no internal approval statement on the result. */}
    {message ? <T variant="meta" accessibilityRole="alert" color={colors.redText} style={styles.message}>{message}</T> : null}
    <View style={{ flexGrow: 1, minHeight: S.sectionTop }} />
    <View pointerEvents="none" style={styles.offscreen}><View ref={card} collapsable={false}><GunaShareCard result={result} /></View></View>
    <Sheet visible={retake} onClose={() => setRetake(false)} title="Take the Gunometer again?" scrollable={false}>
      <T variant="body">Your new answers replace the result from {formatDay(result.takenAt)} ({gunaTitle(result.dominant)}). Only one result is kept.</T>
      <Button label="Take it again" onPress={again} style={styles.sheetPrimary} />
      <Button kind="tertiary" label="Keep my result" onPress={() => setRetake(false)} style={styles.centre} />
    </Sheet>
  </Screen>;
}
function CloseHome() {
  const router = useRouter();
  return <CircleButton icon="close" accessibilityLabel="Close and go to Home" onPress={() => router.replace('/(tabs)')} style={styles.close} />;
}
const styles = StyleSheet.create({
  loading: { padding: S.gutter },
  head: { paddingHorizontal: W.textPad, paddingTop: S.header }, lead: { marginTop: S.sm }, name: { flexDirection: 'row', alignItems: 'baseline', gap: S.row },
  rope: { paddingHorizontal: W.textPad, paddingTop: S.row }, private: { flexDirection: 'row', gap: S.lg, alignItems: 'center', paddingHorizontal: W.textPad, paddingTop: S.md },
  card: { paddingHorizontal: S.gutter, paddingTop: S.actionTop - S.xs }, meaning: { marginTop: S.sm }, shows: { marginTop: S.input }, bullet: { flexDirection: 'row', gap: S.md, paddingLeft: S.sm },
  pair: { flexDirection: 'row', justifyContent: 'space-between' }, centre: { alignSelf: 'center' }, message: { paddingHorizontal: S.gutter, paddingTop: S.row },
  reassure: { paddingHorizontal: W.textPad, paddingTop: S.input },
  sheetPrimary: { marginTop: S.gutter }, close: { alignSelf: 'flex-end' },
  offscreen: { position: 'absolute', left: -W.shareWidth * 2, top: 0 },
});
