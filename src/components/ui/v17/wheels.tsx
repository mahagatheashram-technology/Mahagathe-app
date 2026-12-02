import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { T } from './Text';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Radii as R, v17Size as Z, v17Space as S } from '@/theme/tokens';

const ROW = Z.touch; const ROWS = 5; const MIDDLE = 2;
const SELECTED_TEXT = 22; const SIDE = S.gutter + S.lg;
const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1));
const MINUTES = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0'));
const MERIDIEM = ['AM', 'PM'];

export type WheelTime = { hour12: number; minute: number; pm: boolean };
/** Wheel-style time picker (5 rows, selected row banded), drawn from the v17 TimePicker mock. */
export function TimeWheel({ value, onChange }: { value: WheelTime; onChange: (value: WheelTime) => void }) {
  const { colors } = useTheme();
  return <View style={styles.wheel}>
    <View pointerEvents="none" style={[styles.band, { backgroundColor: colors.fill }]} />
    <View style={styles.columns}>
      <Column label="Hour" items={HOURS} loop index={value.hour12 - 1} onChange={i => onChange({ ...value, hour12: i + 1 })} />
      <Column label="Minute" items={MINUTES} loop index={Math.round(value.minute / 5) % 12} onChange={i => onChange({ ...value, minute: i * 5 })} />
      <Column label="AM or PM" items={MERIDIEM} index={value.pm ? 1 : 0} onChange={i => onChange({ ...value, pm: i === 1 })} />
    </View>
  </View>;
}
function Column({ label, items, index, onChange, loop = false }: { label: string; items: string[]; index: number; onChange: (index: number) => void; loop?: boolean }) {
  const { colors } = useTheme();
  const ref = useRef<ComponentRef<typeof ScrollView>>(null);
  const n = items.length; const base = loop ? n : 0;
  const list = loop ? [...items, ...items, ...items] : items;
  const [dragging, setDragging] = useState<number | null>(null);
  const live = (dragging ?? base + index) % n;
  useEffect(() => { ref.current?.scrollTo({ y: (base + index) * ROW, animated: false }); }, [base, index]);
  const clamp = (position: number) => Math.max(0, Math.min(list.length - 1, position));
  /** `position` is a row in the (possibly tripled) list; the value is its place in one cycle. */
  const pick = (position: number, animated: boolean) => {
    const value = ((clamp(position) % n) + n) % n;
    if (animated) ref.current?.scrollTo({ y: clamp(position) * ROW, animated: true });
    else ref.current?.scrollTo({ y: (base + value) * ROW, animated: false });
    setDragging(null); if (value !== index) onChange(value);
  };
  return <View accessible accessibilityRole="adjustable" accessibilityLabel={label} accessibilityValue={{ text: items[index] }}
    accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
    onAccessibilityAction={e => pick(base + index + (e.nativeEvent.actionName === 'increment' ? 1 : -1), false)} style={styles.column}>
    <ScrollView ref={ref} showsVerticalScrollIndicator={false} snapToInterval={ROW} decelerationRate="fast" scrollEventThrottle={16}
      contentOffset={{ x: 0, y: (base + index) * ROW }} contentContainerStyle={{ paddingVertical: ROW * MIDDLE }}
      onScroll={e => setDragging(clamp(Math.round(e.nativeEvent.contentOffset.y / ROW)))}
      onMomentumScrollEnd={e => pick(Math.round(e.nativeEvent.contentOffset.y / ROW), false)}>
      {list.map((item, i) => <Pressable key={i} accessible={false} onPress={() => pick(i, true)} style={styles.item}>
        <T variant="lead" color={i % n === live ? colors.text : colors.faint}
          style={i % n === live ? { fontFamily: fonts.uiSemibold, fontSize: SELECTED_TEXT, lineHeight: SELECTED_TEXT * 1.3 } : undefined}>{item}</T>
      </Pressable>)}
    </ScrollView>
  </View>;
}
const styles = StyleSheet.create({
  wheel: { height: ROW * ROWS, justifyContent: 'center' },
  band: { position: 'absolute', left: 0, right: 0, top: ROW * MIDDLE, height: ROW, borderRadius: R.control },
  columns: { flexDirection: 'row', paddingHorizontal: SIDE },
  column: { flex: 1, height: ROW * ROWS },
  item: { height: ROW, alignItems: 'center', justifyContent: 'center' },
});
