import { KeyboardAvoidingView, Platform, StyleSheet, View } from 'react-native';
import type { ReactNode } from 'react';

import { Icon, type IconName } from '@/components/ui/Icon';
import { T } from '@/components/ui/v17';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Size as Z, v17Space as S } from '@/theme/tokens';

/** Focused-flow screens keep their action area above the keyboard. */
export function FlowFrame({ children }: { children: ReactNode }) {
  return <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>{children}</KeyboardAvoidingView>;
}
/** Page title + supporting line at the flow gutter. */
export function FlowTitle({ title, body, tone = 'meta' }: { title: string; body?: string; tone?: 'meta' | 'text' }) {
  const { colors } = useTheme();
  return <View style={styles.title}><T variant="title">{title}</T>{body ? <T variant="body" color={tone === 'meta' ? colors.meta : colors.text} style={styles.body}>{body}</T> : null}</View>;
}
/** A 15 pt reassurance line with a small icon, as under the Name, Age and Consent fields. */
export function Hint({ icon, children }: { icon: IconName; children: string }) {
  const { colors } = useTheme();
  return <View style={styles.hint}><View style={{ marginTop: S.xxs }}><Icon name={icon} size={Z.headerIcon} color={colors.meta} strokeWidth={1.8} /></View><T variant="meta" style={styles.hintText}>{children}</T></View>;
}
export const flowGutter = S.gutter + S.xs;
const styles = StyleSheet.create({
  flex: { flex: 1 },
  title: { paddingTop: S.sectionTop, paddingHorizontal: flowGutter },
  body: { marginTop: S.sm },
  hint: { flexDirection: 'row', gap: S.lg, alignItems: 'flex-start' },
  hintText: { flex: 1, fontSize: Z.smallText },
});
