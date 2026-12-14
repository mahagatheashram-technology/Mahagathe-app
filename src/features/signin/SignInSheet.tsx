import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';

import { Button, Input, SheetContent, T } from '@/components/ui/v17';
import { useSignInFlow } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Area, v17Size as Z } from '@/theme/tokens';
import { formatPhone } from './useSignInNav';

const copy = {
  register: { title: 'Sign in to register', body: 'So the ashram can hold your place and message you if plans change. Your lamps and saved words come with you.' },
  // Release 1 feedback: episodes past the third (MHB-10) and Samatha practice (ACC-03) need an account.
  read: { title: 'Sign in to continue reading', body: 'Sign in to continue learning from the lives, actions and choices presented in the Mahābhārata. Your reading place comes with you.' },
  // Round 2 (R2-MED-01): signing in leads to registration; practice opens after the team approves access.
  practice: { title: 'Sign in to begin', body: 'Sign in to register for Samatha Meditation. The Mahagathe team will contact you about the introductory session.' },
  // R2-MHB-02.
  reflect: { title: 'Sign in to save your reflection', body: 'Your reflection notes are private to you and kept in your account.' },
  other: { title: 'Sign in', body: 'Sign in to retain your practice progress and saved teachings.' },
};
/** The /sign-in sheet over whichever screen needed an account. */
export default function SignInSheet() {
  const router = useRouter(); const { colors } = useTheme(); const { sendCode } = useSignInFlow();
  const { then, reason } = useLocalSearchParams<{ then?: string; reason?: string }>();
  const text = reason === 'register' || reason === 'read' || reason === 'practice' || reason === 'reflect' ? copy[reason] : copy.other;
  const [digits, setDigits] = useState(''); const [busy, setBusy] = useState(false); const [error, setError] = useState<string | null>(null);
  const send = async () => {
    if (digits.length !== 10 || busy) return;
    setBusy(true); setError(null);
    try { await sendCode(digits); router.push({ pathname: '/sign-in/code', params: { phone: digits, ...(then ? { then } : {}) } }); }
    catch { setError('We could not send the code. Please try again.'); } finally { setBusy(false); }
  };
  const close = () => router.canGoBack() ? router.back() : router.replace('/(tabs)');
  return <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fill}>
    <Pressable accessibilityRole="button" accessibilityLabel="Close sheet" onPress={close} style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]} />
    <View accessibilityViewIsModal accessibilityLabel={text.title} style={{ maxHeight: Z.sheetMaxHeight }}>
      <SheetContent title={text.title}>
        <T variant="body" color={colors.meta}>{text.body}</T>
        <Input label="Mobile number" value={formatPhone(digits)} onChangeText={value => setDigits(value.replace(/\D/g, '').slice(0, 10))} keyboardType="phone-pad" maxLength={11} autoFocus
          left={<T variant="body" color={colors.meta}>+91</T>} autoComplete="tel" textContentType="telephoneNumber" returnKeyType="send" onSubmitEditing={send} />
        {error ? <T variant="meta" color={colors.redText} accessibilityRole="alert">{error}</T> : null}
        <Button label="Send code by SMS" disabled={digits.length !== 10 || busy} onPress={send} />
        <T variant="meta" style={styles.note}>We never share your number.</T>
      </SheetContent>
    </View>
  </KeyboardAvoidingView>;
}
const styles = StyleSheet.create({ fill: { flex: 1, justifyContent: 'flex-end' }, note: { textAlign: 'center', marginTop: -v17Area.cursor } });
