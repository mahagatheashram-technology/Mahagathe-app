import { useRef, type ComponentRef } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { T } from '@/components/ui/v17';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Area, v17Radii as R, v17Size as Z, v17Space as S } from '@/theme/tokens';

/** Six boxes over one hidden field, so autofill (SMS, and Mail on iOS) and paste work. */
export function CodeInput({ value, onChange, error = false, editable = true, hint = 'Enter the code from the SMS' }: { value: string; onChange: (value: string) => void; error?: boolean; editable?: boolean; hint?: string }) {
  const { colors } = useTheme(); const input = useRef<ComponentRef<typeof TextInput>>(null);
  return <Pressable accessible={false} onPress={() => input.current?.focus()} style={styles.row}>
    {Array.from({ length: 6 }, (_, i) => {
      const active = !error && editable && i === Math.min(value.length, 5);
      return <View key={i} style={[styles.box, { backgroundColor: colors.card, borderColor: error ? colors.redText : active ? colors.text : colors.optionBorder, borderWidth: error || active ? Z.focusBorder : Z.controlBorder }]}>
        <T variant="section" style={{ fontFamily: fonts.serifSemibold, fontSize: v17Area.codeText, lineHeight: v17Area.codeText * 1.25 }} color={colors.text}>{value[i] ?? ''}</T>
      </View>;
    })}
    <TextInput ref={input} value={value} editable={editable} onChangeText={text => onChange(text.replace(/\D/g, '').slice(0, 6))} keyboardType="number-pad" maxLength={6} autoFocus
      textContentType="oneTimeCode" autoComplete="sms-otp" accessibilityLabel="6-digit code" accessibilityHint={hint} caretHidden style={styles.hidden} />
  </Pressable>;
}
const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: S.md },
  box: { flex: 1, height: v17Area.codeBox, borderRadius: R.control, alignItems: 'center', justifyContent: 'center' },
  hidden: { ...StyleSheet.absoluteFill as object, opacity: 0, color: 'transparent' },
});
