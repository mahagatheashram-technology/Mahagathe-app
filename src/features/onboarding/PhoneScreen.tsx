import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BottomActions, Button, FocusHeader, Input, Screen, T } from '@/components/ui/v17';
import { useSession, useSetPhone } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Space as S } from '@/theme/tokens';
import { FlowFrame, FlowTitle, Hint, flowGutter } from './Flow';

/** Required for signed-in adults: one mobile number, so the team can tell them about upcoming events. */
export default function PhoneScreen() {
  const router = useRouter(); const { colors } = useTheme();
  const { next } = useLocalSearchParams<{ next?: string }>();
  const setPhone = useSetPhone(); const { signOut } = useSession();
  const [mobile, setMobile] = useState(''); const [busy, setBusy] = useState(false); const [failed, setFailed] = useState(false);
  const valid = /^[6-9]\d{9}$/.test(mobile);
  const save = async () => {
    if (!valid || busy) return;
    setBusy(true); setFailed(false);
    try {
      await setPhone(mobile);
      if (next) router.replace(next as Href); else if (router.canGoBack()) router.back(); else router.replace('/');
    } catch { setFailed(true); setBusy(false); }
  };
  const leave = async () => { setBusy(true); try { await signOut(); } finally { router.replace('/'); } };
  return <FlowFrame><Screen place="none" scroll={false} footer={<BottomActions><Button label="Continue" disabled={!valid || busy} onPress={save} /></BottomActions>}>
    <FocusHeader left="none" right={<Button label="Sign out" kind="tertiary" size="small" disabled={busy} onPress={leave} />} />
    <FlowTitle title="Your mobile number" body="So we can let you know about upcoming events." />
    <View style={styles.field}>
      <Input label="Mobile" value={mobile} onChangeText={t => setMobile(t.replace(/\D/g, '').slice(-10))} autoFocus keyboardType="phone-pad" autoComplete="tel" textContentType="telephoneNumber" placeholder="10-digit number" maxLength={14} returnKeyType="done" onSubmitEditing={save} accessibilityLabel="Mobile number" />
      {failed ? <T variant="meta" color={colors.redText} accessibilityLiveRegion="polite" style={{ marginTop: S.sm }}>We could not save this number. Please check it and try again.</T> : null}
      <View style={{ marginTop: S.header + S.xxs }}><Hint icon="shieldSafe">We never share your number.</Hint></View>
    </View>
  </Screen></FlowFrame>;
}
const styles = StyleSheet.create({ field: { paddingTop: S.sectionTop - S.xs, paddingHorizontal: flowGutter } });
