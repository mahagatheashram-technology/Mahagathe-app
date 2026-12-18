import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Button, FocusHeader, MoreLink, Screen, T } from '@/components/ui/v17';
import { useSignInFlow } from '@/data';
import { FlowFrame, FlowTitle, flowGutter } from '@/features/onboarding/Flow';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Size as Z, v17Space as S } from '@/theme/tokens';
import { CodeInput } from './CodeInput';
import { formatPhone, useFinishSignIn } from './useSignInNav';

const RESEND_SECONDS = 30;
/** Otp and OtpWrong, for a code sent by email (or SMS, kept for later). Mock mode: any 6 digits work, except 000000. */
export default function CodeScreen() {
  const router = useRouter(); const { colors } = useTheme(); const { sendCode, sendEmailCode, verifyCode } = useSignInFlow();
  const { phone = '', email = '', then } = useLocalSearchParams<{ phone?: string; email?: string; then?: string }>();
  const byEmail = !!email; const identifier = byEmail ? email : phone;
  const finish = useFinishSignIn(then);
  const [code, setCode] = useState(''); const [wrong, setWrong] = useState(false); const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null); const [seconds, setSeconds] = useState(RESEND_SECONDS);
  useEffect(() => { if (seconds <= 0) return; const t = setTimeout(() => setSeconds(s => s - 1), 1000); return () => clearTimeout(t); }, [seconds]);
  const submit = async (value: string) => {
    if (busy) return;
    setBusy(true); setError(null);
    try {
      const result = await verifyCode(value, identifier);
      if (result === 'wrong') setWrong(true);
      else if (result === 'merge') router.replace({ pathname: '/sign-in/merge', params: { ...(then ? { then } : {}) } });
      else finish();
    } catch { setError('We could not check the code. Please try again.'); } finally { setBusy(false); }
  };
  const change = (value: string) => { setCode(value); setWrong(false); setError(null); if (value.length === 6) void submit(value); };
  const resend = async () => { setCode(''); setWrong(false); setError(null); try { await (byEmail ? sendEmailCode(email) : sendCode(phone)); setSeconds(RESEND_SECONDS); } catch { setError('We could not send a new code. Please try again.'); } };
  return <FlowFrame><Screen place="none" scroll={false} footer={!wrong ? <T variant="meta" style={styles.note}>{byEmail ? 'You go on as soon as the code is right.' : 'The code fills in by itself on most phones. You go on as soon as it is right.'}</T> : null}>
    <FocusHeader left="back" />
    <FlowTitle title="Enter the code" body={byEmail ? `We sent a 6-digit code to ${email}. It can take a minute; check spam too.` : `We sent a 6-digit code to +91 ${formatPhone(phone)}.`} />
    <View style={styles.body}>
      <MoreLink onPress={() => router.back()}>{byEmail ? 'Change email' : 'Change number'}</MoreLink>
      <View style={{ marginTop: S.gutter + S.xxs }}><CodeInput value={code} onChange={change} error={wrong} editable={!busy} hint={byEmail ? 'Enter the code from the email' : undefined} /></View>
      {wrong ? <>
        <View accessibilityRole="alert" accessible style={styles.alert}><Icon name="warning" size={Z.smallIcon} color={colors.redText} strokeWidth={1.8} />
          <T variant="meta" color={colors.redText} style={styles.alertText}>{`That code isn’t right. Check the ${byEmail ? 'email' : 'SMS'} and try again.`}</T></View>
        <View style={{ marginTop: S.header }}><Button label="Send a new code" kind="secondary" size="small" onPress={resend} /></View>
      </> : <>
        {error ? <T variant="meta" color={colors.redText} accessibilityRole="alert" style={{ marginTop: S.input }}>{error}</T> : null}
        {seconds > 0 ? <T variant="meta" style={styles.resend} accessibilityLiveRegion="polite">Didn’t get it? You can resend in 0:{String(seconds).padStart(2, '0')}.</T>
          : <View style={{ marginTop: S.input }}><Button label="Send a new code" kind="secondary" size="small" onPress={resend} /></View>}
      </>}
    </View>
  </Screen></FlowFrame>;
}
const styles = StyleSheet.create({
  body: { paddingHorizontal: flowGutter },
  resend: { marginTop: S.input, fontSize: Z.smallText },
  alert: { marginTop: S.input, flexDirection: 'row', alignItems: 'center', gap: S.md },
  alertText: { flex: 1, fontSize: Z.smallText, fontFamily: fonts.uiSemibold },
  note: { textAlign: 'center', paddingTop: S.gutter, paddingHorizontal: flowGutter, paddingBottom: S.actionBottom },
});
