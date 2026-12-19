import { Redirect, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { gunaQuestionCount, likert, questionAt } from './quiz';
import { Icon } from '@/components/ui/Icon';
import { CircleButton, Option, Screen, Segments, T } from '@/components/ui/v17';
import { completeGunometer, saveGunaAnswer, useGunaFullResult, useGunaProgress, useSaveGunaResult, useSession } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Size as Z, v17Space as S, v17Wisdom as W } from '@/theme/tokens';

const ADVANCE_MS = 220;
/** `/gunometer/quiz`: one question at a time, tap an answer to go on, progress saved. */
export function GunaQuiz() {
  const router = useRouter(); const { from } = useLocalSearchParams<{ from?: string }>(); const { colors } = useTheme();
  const progress = useGunaProgress(); const existing = useGunaFullResult();
  const saveToAccount = useSaveGunaResult(); const { canUsePersonalFeatures: member } = useSession();
  const answered = Object.keys(progress).length;
  const [index, setIndex] = useState(() => Math.min(answered, gunaQuestionCount - 1));
  const [busy, setBusy] = useState(false); const [error, setError] = useState<string | null>(null);
  const startedAt = useRef<number | undefined>(undefined); const lock = useRef(false); const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => { startedAt.current = Date.now(); return () => { if (timer.current) clearTimeout(timer.current); }; }, []);
  const q = questionAt(index);
  const resultHref = from ? `/gunometer/result?from=${from}` as const : '/gunometer/result' as const;
  const leave = () => existing ? router.replace(resultHref) : router.replace('/(tabs)');
  const finish = async (answers: Record<string, number>) => {
    setBusy(true); setError(null);
    try {
      const result = await completeGunometer(answers, startedAt.current);
      // Signed in, keep it on the account too, so it is still there after the app is closed. A failure shows the retry.
      if (member) await saveToAccount(result);
      router.replace(resultHref);
    }
    catch { setError('We could not save your result. Your answers are still here. Please try again.'); lock.current = false; setBusy(false); }
  };
  const answer = (value: number) => {
    if (lock.current || busy) return;
    lock.current = true; saveGunaAnswer(q.id, value);
    const next = { ...progress, [q.id]: value };
    timer.current = setTimeout(() => {
      timer.current = null;
      if (index === gunaQuestionCount - 1) void finish(next); else { setIndex(i => i + 1); lock.current = false; }
    }, ADVANCE_MS);
  };
  if (!q) return <Redirect href="/gunometer/intro" />;
  return <Screen place="wisdom" footer={<View style={styles.foot}>
    {error ? <T variant="meta" accessibilityRole="alert" color={colors.redText} style={styles.error}>{error}</T> : <View style={styles.saved}><Icon name="check" size={Z.smallIcon - 2} color={colors.meta} strokeWidth={2.2} /><T variant="meta">Tap an answer to go on. Your progress is saved.</T></View>}
  </View>}>
    <View style={styles.bar}>
      <CircleButton icon="back" accessibilityLabel={index ? 'Previous question' : 'Back'} onPress={() => { if (timer.current) { clearTimeout(timer.current); timer.current = null; } lock.current = false; if (index) setIndex(i => i - 1); else if (router.canGoBack()) router.back(); else leave(); }} />
      <Segments done={index} total={gunaQuestionCount} accessibilityLabel={`Question ${index + 1} of ${gunaQuestionCount}`} style={styles.segments} />
      <T variant="meta" accessibilityLiveRegion="polite" style={styles.count}>{index + 1} of {gunaQuestionCount}</T>
      <Pressable accessibilityRole="button" accessibilityLabel="Stop and come back later" onPress={leave} style={styles.stop}><T variant="item" color={colors.meta} style={{ fontSize: Z.smallText }}>Stop</T></Pressable>
    </View>
    <View style={styles.ask}>
      <T variant="meta" style={{ fontSize: Z.smallText }}>How often is this true for you?</T>
      <T variant="title" accessibilityLiveRegion="polite" style={styles.question}>{q.text}</T>
    </View>
    <View style={{ flexGrow: 1, minHeight: S.sectionTop }} />
    <View accessibilityRole="radiogroup" accessibilityLabel={q.text} style={styles.options}>
      {likert.map(option => <Option key={option.value} label={option.label} selected={progress[q.id] === option.value} disabled={busy} onPress={() => answer(option.value)} />)}
    </View>
  </Screen>;
}
const styles = StyleSheet.create({
  bar: { paddingHorizontal: S.header, flexDirection: 'row', alignItems: 'center', gap: S.row }, segments: { flex: 1 },
  count: { fontFamily: fonts.uiSemibold }, stop: { minHeight: Z.touch, justifyContent: 'center' },
  ask: { paddingHorizontal: W.textPad, paddingTop: S.actionBottom + S.sm }, question: { marginTop: S.row, fontFamily: fonts.serifMedium },
  options: { paddingHorizontal: S.gutter, paddingTop: S.actionTop, gap: S.md },
  foot: { paddingTop: S.row, paddingHorizontal: S.gutter, paddingBottom: S.actionBottom }, saved: { flexDirection: 'row', gap: S.sm, alignItems: 'center', justifyContent: 'center' }, error: { textAlign: 'center' },
});
