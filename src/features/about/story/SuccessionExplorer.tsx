import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View, type GestureResponderEvent, type LayoutChangeEvent } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Card, Chip, MoreLink, Sheet, T } from '@/components/ui/v17';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Size as Z, v17Space as S, v17Story as Y } from '@/theme/tokens';
import { useSeenOnce } from './inView';
import { tick, useReducedMotion } from './motion';

const GROUP = 10;
const clamp = (n: number, max: number) => Math.min(max, Math.max(1, n));

/**
 * The Line of Succession as seventy lamps in one line, in the red of the Practice ring. Every lamp up to the chosen
 * Mahādhibhū is lit. Move with the arrows, by dragging along the lamps, by a range of ten (navigation only, not a
 * period of history) or from the full list. Names and positions come from `SUCCESSION` exactly; nothing else is shown.
 */
export function SuccessionExplorer({ names, definition }: { names: string[]; definition: string }) {
  const { colors, mode } = useTheme(); const reduced = useReducedMotion();
  const total = names.length;
  const [sel, setSel] = useState(1);
  const [listOpen, setListOpen] = useState(false);
  const box = useRef<ComponentRef<typeof View>>(null); const seen = useSeenOnce(box);
  // The lamps light once, one after another, when the card first scrolls into view.
  const [lit, setLit] = useState(0);
  const lighting = useRef(false);
  useEffect(() => {
    if (!seen || reduced || lighting.current) return;
    lighting.current = true;
    const step = Y.lamp.lightMs / total; let n = 0;
    const id = setInterval(() => { n += 1; setLit(n); if (n >= total) clearInterval(id); }, step);
    return () => { clearInterval(id); setLit(total); };
  }, [seen, reduced, total]);
  // With reduced motion every lamp up to the selection is lit at once.
  const shown = seen && reduced ? sel : Math.min(sel, lit);

  const go = (n: number) => { const next = clamp(n, total); if (next !== sel) { setSel(next); tick(); } };
  const width = useRef(0);
  const fromTouch = (e: GestureResponderEvent) => { if (width.current > 0) go(Math.round(e.nativeEvent.locationX / width.current * (total - 1)) + 1); };
  const group = Math.floor((sel - 1) / GROUP);
  // Keep the chosen range of ten in view in the chip row.
  const chips = useRef<ComponentRef<typeof ScrollView>>(null); const chipX = useRef<number[]>([]);
  useEffect(() => { chips.current?.scrollTo({ x: Math.max(0, (chipX.current[group] ?? 0) - S.cardPad), animated: !reduced }); }, [group, reduced]);

  return <View ref={box} collapsable={false}>
    <Card style={styles.card}>
      <View accessible accessibilityRole="adjustable" accessibilityLabel="Mahādhibhū" accessibilityValue={{ text: `${sel} of ${total}, ${names[sel - 1]}` }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={e => go(e.nativeEvent.actionName === 'increment' ? sel + 1 : sel - 1)}>
        <View style={styles.stage}>
          <Arrow dir="back" disabled={sel === 1} onPress={() => go(sel - 1)} />
          <View style={styles.name}>
            <T variant="meta" style={styles.center}><T variant="meta" color={colors.mark} style={{ fontFamily: fonts.serifMedium }}>{sel}</T>{` of ${total}`}</T>
            <T variant="title" style={styles.center}>{names[sel - 1]}</T>
          </View>
          <Arrow dir="forward" disabled={sel === total} onPress={() => go(sel + 1)} />
        </View>
        {/* Drag or tap along the lamps. The dots ignore touches so locationX is measured across the whole row. */}
        <View style={styles.lamps} onLayout={(e: LayoutChangeEvent) => { width.current = e.nativeEvent.layout.width; }}
          onStartShouldSetResponder={() => true} onMoveShouldSetResponder={() => true} onResponderTerminationRequest={() => false}
          onResponderGrant={fromTouch} onResponderMove={fromTouch}>
          {names.map((_, i) => {
            const on = i < shown; const here = i + 1 === sel;
            return <View key={i} pointerEvents="none" style={[styles.slot, i && i % GROUP === 0 ? { marginLeft: Y.lamp.groupGap } : null]}>
              <View style={[here ? styles.selected : styles.lamp, { backgroundColor: on ? colors.lampRed : colors.optionBorder },
                here ? { outlineColor: colors.lampRed } : null,
                on && mode === 'dark' && Platform.OS !== 'android' ? { shadowColor: colors.lampRed, shadowOpacity: 1, shadowRadius: Y.lamp.glow, shadowOffset: { width: 0, height: 0 } } : null]} />
            </View>;
          })}
        </View>
      </View>
      <ScrollView ref={chips} horizontal showsHorizontalScrollIndicator={false} style={styles.chips} contentContainerStyle={styles.chipRow}>
        {Array.from({ length: Math.ceil(total / GROUP) }, (_, g) => {
          const from = g * GROUP + 1; const to = Math.min(total, from + GROUP - 1);
          return <View key={g} onLayout={e => { chipX.current[g] = e.nativeEvent.layout.x; }}>
            <Chip label={`${from}–${to}`} accessibilityLabel={`Mahādhibhūs ${from} to ${to}`} selected={g === group} onPress={() => go(from)} />
          </View>;
        })}
      </ScrollView>
      <View style={styles.links}>
        <MoreLink onPress={() => setListOpen(true)}>See all seventy</MoreLink>
        <MoreLink onPress={() => go(total)}>The present Mahādhibhū</MoreLink>
      </View>
    </Card>
    <Sheet visible={listOpen} onClose={() => setListOpen(false)} title="All seventy">
      <T variant="meta">{definition}</T>
      <View>
        {names.map((name, i) => {
          const here = i + 1 === sel;
          return <Pressable key={`${i}-${name}`} accessibilityRole="button" accessibilityLabel={`${i + 1}, ${name}`} accessibilityState={{ selected: here }}
            onPress={() => { go(i + 1); setListOpen(false); }}
            style={[styles.row, here ? { backgroundColor: colors.fill } : null, i % GROUP === 0 && i ? { marginTop: S.md } : null]}>
            <T variant="quoteSmall" color={colors.mark} style={styles.ordinal}>{i + 1}</T>
            <T variant="quoteSmall" color={colors.text} style={{ flex: 1 }}>{name}</T>
          </Pressable>;
        })}
      </View>
    </Sheet>
  </View>;
}

function Arrow({ dir, disabled, onPress }: { dir: 'back' | 'forward'; disabled: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  return <Pressable accessibilityRole="button" accessibilityLabel={dir === 'back' ? 'Previous Mahādhibhū' : 'Next Mahādhibhū'} accessibilityState={{ disabled }}
    disabled={disabled} onPress={onPress} hitSlop={S.xs}
    style={[styles.arrow, { backgroundColor: colors.fill, opacity: disabled ? Z.mutedOpacity : 1 }]}>
    <View style={dir === 'forward' ? styles.flip : null}><Icon name="back" size={Z.headerIcon} color={colors.text} strokeWidth={2.2} /></View>
  </Pressable>;
}

const styles = StyleSheet.create({
  card: { marginHorizontal: S.gutter, marginTop: S.header, paddingTop: S.gutter, paddingBottom: S.xs },
  stage: { flexDirection: 'row', alignItems: 'center', gap: S.md },
  name: { flex: 1, minWidth: 0 },
  center: { textAlign: 'center' },
  arrow: { width: Z.touch, height: Z.touch, borderRadius: Z.touch / 2, alignItems: 'center', justifyContent: 'center' },
  flip: { transform: [{ scaleX: -1 }] },
  lamps: { marginTop: S.input, height: Y.lamp.track, flexDirection: 'row', alignItems: 'center' },
  slot: { flex: 1, alignItems: 'center', justifyContent: 'center', height: Y.lamp.track },
  lamp: { width: Y.lamp.size, height: Y.lamp.size, borderRadius: Y.lamp.size / 2 },
  selected: { width: Y.lamp.selected, height: Y.lamp.selected, borderRadius: Y.lamp.selected / 2, borderWidth: 0,
    outlineWidth: Y.lamp.ring, outlineOffset: Y.lamp.ringGap, outlineStyle: 'solid' },
  chips: { marginTop: S.md, marginHorizontal: -S.cardPad },
  chipRow: { gap: S.md, paddingHorizontal: S.cardPad },
  links: { flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap', marginTop: S.xs },
  row: { minHeight: Z.touch + S.xs, flexDirection: 'row', alignItems: 'center', gap: S.input, paddingHorizontal: S.row, borderRadius: S.row },
  ordinal: { minWidth: Z.lead - S.xs, textAlign: 'right' },
});
