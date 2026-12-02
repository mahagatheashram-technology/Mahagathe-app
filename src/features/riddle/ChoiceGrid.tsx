import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { Option } from '@/components/ui/v17';
import { v17Space as S } from '@/theme/tokens';

export type Choice = { value: string; label: string };
/** Options laid out in 1 or 2 columns with the 8 pt gap used by the riddle and Age screens. */
export function ChoiceGrid({ choices, value, onChange, columns = 1, center = false, accessibilityLabel = 'Your answer', style, optionStyle, state }: {
  choices: Choice[]; value?: string | null; onChange?: (value: string) => void; columns?: 1 | 2; center?: boolean;
  accessibilityLabel?: string; style?: StyleProp<ViewStyle>; optionStyle?: StyleProp<ViewStyle>;
  /** Reveal state: the picked wrong choice, the right choice, and the rest dimmed. */
  state?: { wrong?: string | null; right?: string };
}) {
  const rows = Array.from({ length: Math.ceil(choices.length / columns) }, (_, i) => choices.slice(i * columns, (i + 1) * columns));
  return <View accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel} style={[styles.grid, style]}>
    {rows.map((row, i) => <View key={i} style={styles.row}>
      {row.map(choice => {
        const wrong = !!state && state.wrong === choice.value; const right = !!state && state.right === choice.value;
        return <Option key={choice.value} label={choice.label} center={center} style={[{ flex: 1 }, optionStyle]}
          selected={state ? right : choice.value === value} wrong={wrong} dimmed={!!state && !wrong && !right}
          accessibilityLabel={state ? `${choice.label}${right ? ', the answer' : wrong ? ', your choice, not right' : ''}` : choice.label}
          onPress={state ? undefined : () => onChange?.(choice.value)} />;
      })}
      {columns > 1 ? Array.from({ length: columns - row.length }, (_, k) => <View key={`pad${k}`} style={{ flex: 1 }} />) : null}
    </View>)}
  </View>;
}
const styles = StyleSheet.create({ grid: { gap: S.md }, row: { flexDirection: 'row', gap: S.md } });
