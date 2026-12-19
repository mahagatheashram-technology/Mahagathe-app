import { useState } from 'react';
import { LayoutAnimation, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { T } from '@/components/ui/v17';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Size as Z, v17Space as S } from '@/theme/tokens';
import { tick, useReducedMotion } from './motion';

/** One question that opens to its answer. Closed by default; the height change animates unless reduced motion is on. */
export function AccordionRow({ q, a }: { q: string; a: string }) {
  const { colors } = useTheme(); const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const toggle = () => {
    if (!reduced) LayoutAnimation.configureNext(LayoutAnimation.create(220, 'easeInEaseOut', 'opacity'));
    setOpen(o => !o); tick();
  };
  return <View>
    <Pressable accessibilityRole="button" accessibilityLabel={q} accessibilityState={{ expanded: open }} onPress={toggle} style={styles.row}>
      <T variant="item" style={{ flex: 1 }}>{q}</T>
      <View style={open ? styles.up : null}><Icon name="chevronDown" size={Z.smallIcon} color={colors.meta} /></View>
    </Pressable>
    {open ? <T variant="body" style={styles.answer}>{a}</T> : null}
  </View>;
}
const styles = StyleSheet.create({
  row: { minHeight: Z.row, flexDirection: 'row', alignItems: 'center', gap: S.row, paddingHorizontal: S.cardPad, paddingVertical: S.row },
  up: { transform: [{ rotate: '180deg' }] },
  answer: { paddingHorizontal: S.cardPad, paddingBottom: S.cardPad },
});
