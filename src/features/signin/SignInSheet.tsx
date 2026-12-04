import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';

import { Button, Input, SheetContent, T } from '@/components/ui/v17';
import { looksLikeEmail, useSignInFlow, type AuthProvider } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Area, v17Size as Z, v17Space as S } from '@/theme/tokens';
import { ProviderMark } from './ProviderMark';
import { useFinishSignIn } from './useSignInNav';

const copy = {
  register: { title: 'Sign in to register', body: 'So the ashram can hold your place and reach you if plans change. Your lamps and saved words come with you.' },
  other: { title: 'Sign in', body: 'Your lamps and saved words come with you.' },
};
const providerLabel: Record<AuthProvider, string> = { google: 'Continue with Google', apple: 'Continue with Apple' };
// Apple on iOS only: App Store rules ask for it next to Google there; Android users rarely have an Apple ID.
const providers: AuthProvider[] = Platform.OS === 'ios' ? ['apple', 'google'] : ['google'];

/** The /sign-in sheet over whichever screen needed an account: Apple, Google, or a code by email. */
export default function SignInSheet() {
  const router = useRouter(); const { colors } = useTheme(); const { sendEmailCode, withProvider } = useSignInFlow();
  const { then, reason } = useLocalSearchParams<{ then?: string; reason?: string }>();
  const finish = useFinishSignIn(then);
  const text = reason === 'register' ? copy.register : copy.other;
  const [email, setEmail] = useState(''); const [busy, setBusy] = useState<AuthProvider | 'email' | null>(null); const [error, setError] = useState<string | null>(null);
  const valid = looksLikeEmail(email);
  const send = async () => {
    if (!valid || busy) return;
    setBusy('email'); setError(null);
    try { await sendEmailCode(email); router.push({ pathname: '/sign-in/code', params: { email: email.trim().toLowerCase(), ...(then ? { then } : {}) } }); }
    catch { setError('We could not send the code. Please try again.'); } finally { setBusy(null); }
  };
  const continueWith = async (provider: AuthProvider) => {
    if (busy) return;
    setBusy(provider); setError(null);
    try {
      const result = await withProvider(provider);
      if (result === 'merge') router.replace({ pathname: '/sign-in/merge', params: { ...(then ? { then } : {}) } });
      else if (result === 'ok') finish();
    } catch { setError(`We could not sign you in with ${provider === 'google' ? 'Google' : 'Apple'}. Please try again.`); } finally { setBusy(null); }
  };
  const close = () => router.canGoBack() ? router.back() : router.replace('/(tabs)');
  return <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.fill}>
    <Pressable accessibilityRole="button" accessibilityLabel="Close sheet" onPress={close} style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]} />
    <View accessibilityViewIsModal accessibilityLabel={text.title} style={{ maxHeight: Z.sheetMaxHeight }}>
      <SheetContent title={text.title}>
        <T variant="body" color={colors.meta}>{text.body}</T>
        {providers.map(provider => <Button key={provider} kind="secondary" disabled={!!busy} accessibilityLabel={providerLabel[provider]} onPress={() => continueWith(provider)}
          content={<View style={styles.providerRow}><ProviderMark provider={provider} /><T variant="item" color={busy ? colors.faint : colors.text}>{busy === provider ? 'Opening…' : providerLabel[provider]}</T></View>} />)}
        <View style={styles.divider} accessible={false}>
          <View style={[styles.rule, { backgroundColor: colors.hairline }]} /><T variant="meta">or</T><View style={[styles.rule, { backgroundColor: colors.hairline }]} />
        </View>
        <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
          autoComplete="email" textContentType="emailAddress" returnKeyType="send" onSubmitEditing={send} />
        {error ? <T variant="meta" color={colors.redText} accessibilityRole="alert">{error}</T> : null}
        <Button label={busy === 'email' ? 'Sending…' : 'Email me a code'} disabled={!valid || !!busy} onPress={send} />
        <T variant="meta" style={styles.note}>We never share your email.</T>
      </SheetContent>
    </View>
  </KeyboardAvoidingView>;
}
const styles = StyleSheet.create({
  fill: { flex: 1, justifyContent: 'flex-end' },
  providerRow: { flexDirection: 'row', alignItems: 'center', gap: S.md },
  divider: { flexDirection: 'row', alignItems: 'center', gap: S.md },
  rule: { flex: 1, height: Z.border },
  note: { textAlign: 'center', marginTop: -v17Area.cursor },
});
