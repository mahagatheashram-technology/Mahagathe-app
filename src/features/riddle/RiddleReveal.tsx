import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { T } from '@/components/ui/v17';
import type { Riddle } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Area, v17Size as Z, v17Space as S } from '@/theme/tokens';

/** The 28 pt round mark: a tick for right, a cross for wrong. */
export function ResultMark({ kind }: { kind: 'right' | 'wrong' }) {
  const { colors } = useTheme();
  return <View style={[styles.mark, { backgroundColor: kind === 'right' ? colors.selFill : colors.actionRed }]}>
    <Icon name={kind === 'right' ? 'check' : 'close'} size={Z.smallIcon} color={kind === 'right' ? colors.selText : colors.white} strokeWidth={2.4} />
  </View>;
}
/** "You got it." / "Not quite. The answer:", the answer, its source, the Sanskrit, its meaning and "Think about it". */
export function RiddleReveal({ riddle, size = 'title', hideSource = false }: { riddle: Riddle; size?: 'display' | 'title'; hideSource?: boolean }) {
  const { colors } = useTheme();
  // Half the riddles are from the Bhagavad Gītā, so the lead names no speaker.
  const lead = riddle.correct === true ? 'You got it.' : riddle.correct === false ? 'Not quite. The answer:' : 'The answer:';
  return <View>
    <View accessibilityRole="alert" accessible accessibilityLabel={lead} style={styles.result}>
      {riddle.correct !== null ? <ResultMark kind={riddle.correct ? 'right' : 'wrong'} /> : null}
      <T variant="item" color={riddle.correct === false ? colors.redText : colors.text}>{lead}</T>
    </View>
    <T variant={size} color={colors.terracotta} style={styles.answer}>{riddle.answer}.</T>
    {hideSource ? null : <T variant="caption" style={styles.caption}>{riddle.source}</T>}
    {riddle.sanskrit ? <T variant="body" accessibilityLanguage="sa" style={styles.sanskrit}>{riddle.sanskrit}</T> : null}
    <T variant="quoteSmall" style={styles.meaning}>{riddle.meaning}</T>
    {riddle.reflection ? <>
      <T variant="item" style={styles.think}>Think about it</T>
      <T variant="body" color={colors.meta} style={styles.reflection}>{riddle.reflection}</T>
    </> : null}
    {riddle.reviewStatus ? <T variant="caption" style={styles.think}>Draft for review · {riddle.reviewStatus}</T> : null}
  </View>;
}
const styles = StyleSheet.create({
  mark: { width: v17Area.markBadge, height: v17Area.markBadge, borderRadius: v17Area.markBadge / 2, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  result: { flexDirection: 'row', alignItems: 'center', gap: S.lg, marginTop: S.header },
  answer: { marginTop: S.md }, caption: { marginTop: S.xs }, meaning: { marginTop: S.row },
  sanskrit: { marginTop: S.row }, think: { marginTop: S.row }, reflection: { marginTop: S.xs },
});
