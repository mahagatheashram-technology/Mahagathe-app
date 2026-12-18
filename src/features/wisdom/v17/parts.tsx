import { useRouter, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button, Card, T } from '@/components/ui/v17';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Size as Z, v17Space as S, v17Wisdom as W } from '@/theme/tokens';

export const asHref = (path: string) => path as Href;
/** Back that still lands in Wisdom after a deep link. */
export function useWisdomBack() {
  const router = useRouter();
  return () => router.canGoBack() ? router.back() : router.replace('/(tabs)/wisdom');
}

/** A quoted line (18 pt serif) with a meta line, as in the Mahamuni's words card. */
export function QuoteRow({ quote, meta, first, onPress, children }: { quote: string; meta?: string; first?: boolean; onPress?: () => void; children?: ReactNode }) {
  const { colors } = useTheme();
  const body = <>
    <T variant="quote" style={styles.quote}>{quote}</T>
    {children}
    {meta ? <T variant="meta" style={styles.meta}>{meta}</T> : null}
  </>;
  const style = [styles.row, first ? null : { borderTopWidth: Z.border, borderTopColor: colors.hairline }];
  return onPress ? <Pressable accessibilityRole="link" accessibilityLabel={[quote, meta].filter(Boolean).join(', ')} onPress={onPress} style={style}>{body}</Pressable> : <View style={style}>{body}</View>;
}
export function QuoteCard({ children }: { children: ReactNode }) {
  return <Card padded={false} style={styles.card}>{children}</Card>;
}
/** Gutter wrapper for blocks that are not full-bleed. */
export function Gutter({ children, top = 0 }: { children: ReactNode; top?: number }) {
  return <View style={{ paddingHorizontal: S.gutter, marginTop: top }}>{children}</View>;
}
/** The Yuva Chetana invitation on Mahābhārata pages (copy S34.03–04 / S35.01–02, approved). */
export function YuvaInvitation() {
  const router = useRouter();
  return <Gutter top={S.cardGap}><Card>
    <T variant="body">Want to understand the Mahābhārata better? Explore our scriptures through guided learning, discussion and contemplation at Yuva Chetana.</T>
    <Button kind="secondary" size="small" label="Join Yuva Chetana" onPress={() => router.push('/programme/yuva')} style={styles.invite} />
  </Card></Gutter>;
}
export const serifMedium = { fontFamily: fonts.serifMedium };
export const semibold = { fontFamily: fonts.uiSemibold };
const styles = StyleSheet.create({
  row: { paddingVertical: S.input, paddingHorizontal: S.cardPad },
  quote: { fontSize: W.quoteRow, lineHeight: W.quoteRow * 1.4 },
  meta: { marginTop: S.xs },
  card: { overflow: 'hidden' },
  invite: { marginTop: S.row, alignSelf: 'flex-start' },
});
