import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BottomActions, Button, FocusHeader, Input, Screen, T } from '@/components/ui/v17';
import { isMinor, requestGuardianConsent, useProfile, useRequestGuardianConsent, useSession } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Space as S } from '@/theme/tokens';
import { FlowFrame, FlowTitle, Hint, flowGutter } from './Flow';

/** Under-18 bands only. "Do this later" is allowed. */
export default function ConsentScreen() {
  const router = useRouter(); const { colors } = useTheme();
  const [phone, setPhone] = useState(''); const [busy, setBusy] = useState(false); const [error, setError] = useState<string | null>(null);
  // PRO-05: from Edit Profile the person returns to Profile; first open goes on to the Gunometer.
  const { then } = useLocalSearchParams<{ then?: string }>();
  // Signed in, the request goes to the account (the team and the guardian SMS); this phone also remembers it.
  const { isSignedIn } = useSession(); const profile = useProfile(); const toAccount = useRequestGuardianConsent();
  const done = () => router.replace(then === '/profile' ? '/profile' : '/gunometer/intro');
  const send = async () => {
    if (busy) return;
    setBusy(true); setError(null);
    try {
      if (isSignedIn && profile?.ageBand && isMinor(profile.ageBand)) await toAccount({ ageBand: profile.ageBand, guardianPhone: phone });
      await requestGuardianConsent(phone); done();
    } catch { setError('We could not send the request. Check the number and try again.'); } finally { setBusy(false); }
  };
  return <FlowFrame><Screen place="none" scroll={false} footer={<BottomActions>
    <Button label="Send the request" disabled={phone.length !== 10 || busy} onPress={send} />
    <Button label="Do this later" kind="tertiary" onPress={done} />
  </BottomActions>}>
    <FocusHeader left="back" />
    <FlowTitle title="Ask a parent or guardian" />
    <View style={styles.copy}>
      <T variant="body">You can read the stories and play the riddle now.</T>
      <T variant="body" color={colors.meta} style={{ marginTop: S.md }}>A parent or guardian needs to say OK before you take the Gunometer or register for a programme.</T>
      <Input label="Their mobile number" containerStyle={{ marginTop: S.gutter + S.xxs }} value={phone} onChangeText={value => setPhone(value.replace(/\D/g, '').slice(0, 10))}
        left={<T variant="body" color={colors.meta}>+91</T>} placeholder="Parent or guardian’s number" keyboardType="phone-pad" maxLength={10} autoComplete="tel" textContentType="telephoneNumber" />
      <View style={{ marginTop: S.input }}><Hint icon="infoDot">They get one SMS with a link to approve. We contact them only about this.</Hint></View>
      {error ? <T variant="meta" color={colors.redText} accessibilityRole="alert" style={{ marginTop: S.input }}>{error}</T> : null}
    </View>
  </Screen></FlowFrame>;
}
const styles = StyleSheet.create({ copy: { paddingTop: S.lg, paddingHorizontal: flowGutter } });
