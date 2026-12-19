import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { MoreLink, Sheet, T } from '@/components/ui/v17';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Radii as R, v17Size as Z, v17Space as S, v17Story as Y } from '@/theme/tokens';
import { tick } from './motion';

type Item = { label: string; value: string; meaning: string };

/** The eight names of the tradition as tiles, two to a row. A tap opens the approved meaning, word for word, in the app's sheet. */
export function IdentityTiles({ items }: { items: Item[] }) {
  const { colors } = useTheme();
  const [open, setOpen] = useState<number | null>(null);
  const item = open === null ? null : items[open];
  const show = (i: number) => { setOpen(i); tick(); };
  return <View style={styles.grid}>
    {items.map((it, i) => <Pressable key={it.label} accessibilityRole="button" accessibilityLabel={`${it.label}, ${it.value}`} accessibilityHint="Opens its meaning"
      onPress={() => show(i)} style={({ pressed }) => [styles.tile, { backgroundColor: colors.card, borderColor: colors.hairline, opacity: pressed ? Z.pressedOpacity : 1 }]}>
      <T variant="meta">{it.label}</T>
      <T variant="quoteSmall">{it.value}</T>
    </Pressable>)}
    <Sheet visible={!!item} onClose={() => setOpen(null)} accessibilityLabel={item ? `${item.label}, ${item.value}` : undefined}>
      {item && open !== null ? <>
        <View><T variant="meta">{item.label}</T><T variant="title">{item.value}</T></View>
        <T variant="body">{item.meaning}</T>
        <View style={styles.nav}>
          <MoreLink disabled={open === 0} onPress={() => show(open - 1)} accessibilityLabel={open > 0 ? `Previous: ${items[open - 1].label}` : 'Previous'}
            style={{ opacity: open === 0 ? Z.mutedOpacity : 1 }}>Previous</MoreLink>
          <MoreLink disabled={open === items.length - 1} onPress={() => show(open + 1)} accessibilityLabel={open < items.length - 1 ? `Next: ${items[open + 1].label}` : 'Next'}
            style={{ opacity: open === items.length - 1 ? Z.mutedOpacity : 1 }}>Next</MoreLink>
        </View>
      </> : null}
    </Sheet>
  </View>;
}
const styles = StyleSheet.create({
  grid: { marginHorizontal: S.gutter, marginTop: S.header, flexDirection: 'row', flexWrap: 'wrap', gap: S.lg },
  tile: { flexGrow: 1, flexBasis: '45%', minHeight: Y.tileMin, borderWidth: Z.border, borderRadius: R.control + S.xs, paddingHorizontal: S.input, paddingVertical: S.row, justifyContent: 'space-between', gap: S.xs },
  nav: { flexDirection: 'row', justifyContent: 'space-between' },
});
