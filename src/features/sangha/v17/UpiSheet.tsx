import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Button, CardRows, ListRow, Sheet, Slot, T } from '@/components/ui/v17';
import { isLiveBackend } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Radii as R, v17Size as Z, v17Space as S } from '@/theme/tokens';

const apps = ['Google Pay', 'PhonePe', 'Paytm', 'BHIM'];

/**
 * "Pay with your UPI app" sheet, shared by Give and the Bala Chetana fee. Choosing an app hands off to it; with no
 * keys the mock approves straight away. Preview builds also offer a way to see the "didn't go through" screen.
 */
export function UpiSheet({ visible, onClose, summary, intro, busy, onPick, onFail }: {
  visible: boolean; onClose: () => void; summary: ReactNode; intro: string; busy?: boolean;
  onPick: (app: string) => void; onFail?: () => void;
}) {
  const { colors } = useTheme();
  const lead = (name: string) => <View style={[styles.app, { borderColor: colors.hairline }]}><T variant="caption" color={colors.meta} style={{ fontFamily: fonts.uiBold }}>{name[0]}</T></View>;
  return <Sheet visible={visible} onClose={busy ? () => {} : onClose} accessibilityLabel="Pay with your UPI app">
    {typeof summary === 'string' ? <T variant="meta">{summary}</T> : summary}
    <T variant="section">Pay with your UPI app</T>
    <T variant="body" color={colors.meta}>{intro}</T>
    <CardRows style={{ opacity: busy ? Z.mutedOpacity : 1 }}>
      {apps.map(app => <ListRow key={app} title={app} lead={lead(app)} onPress={busy ? undefined : () => onPick(app)} accessibilityLabel={`Pay with ${app}`} />)}
      <ListRow title="Another UPI app" icon="phone" onPress={busy ? undefined : () => onPick('Other')} />
    </CardRows>
    {busy ? <T variant="meta" accessibilityLiveRegion="polite" style={styles.centre}>Waiting for your UPI app…</T> : <View style={styles.upiId}>
      <T variant="meta">Or pay to UPI ID </T><Slot label="UPI ID" />
    </View>}
    {!isLiveBackend && onFail ? <Button kind="tertiary" tone="dim" size="small" label="Preview: payment didn’t go through" disabled={busy} onPress={onFail} style={styles.preview} /> : null}
  </Sheet>;
}
const styles = StyleSheet.create({
  app: { width: Z.lead, height: Z.lead, borderRadius: R.time, borderWidth: Z.border, alignItems: 'center', justifyContent: 'center' },
  centre: { textAlign: 'center' },
  upiId: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', flexWrap: 'wrap', gap: S.xs },
  preview: { alignSelf: 'center' },
});
