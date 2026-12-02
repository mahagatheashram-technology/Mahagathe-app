import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { BottomActions, Button, FocusHeader, Screen, T } from '@/components/ui/v17';
import { useRiddle } from '@/data';
import { ChoiceGrid } from '@/features/riddle/ChoiceGrid';
import { RiddleReveal } from '@/features/riddle/RiddleReveal';
import { useShareRiddle } from '@/features/riddle/useShareRiddle';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Size as Z, v17Space as S } from '@/theme/tokens';

/** FirstRiddle, FirstRiddleAnswer and FirstRiddleWrong: one screen, three states. Skip is always there. */
export default function RiddleScreen() {
  const router = useRouter(); const { colors } = useTheme();
  const { riddle, answer } = useRiddle(); const { share, host } = useShareRiddle(riddle);
  const next = () => router.push('/onboarding/name');
  const revealed = !!riddle?.revealed;
  const choices = riddle?.choices.map(c => ({ value: c, label: c })) ?? [];
  return <Screen place="home" scroll={false} footer={riddle ? <BottomActions>
    {revealed ? <>
      <Button label="Continue" onPress={next} />
      <Button label={riddle.correct === false ? 'Challenge a friend' : 'Ask a friend'} kind="secondary" icon="share" onPress={share} />
    </> : <>
      <ChoiceGrid choices={choices} onChange={choice => { void answer(choice); }} />
      <View style={styles.show}><Button label="Just show me" kind="tertiary" size="small" onPress={() => { void answer(null); }} /></View>
    </>}
  </BottomActions> : null}>
    <FocusHeader left="none" right={<Button label="Skip" kind="tertiary" size="small" onPress={next} />} />
    <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <T variant="eyebrow">Today’s riddle from the Mahabharata</T>
      {riddle === undefined ? <T variant="meta" style={styles.top}>Loading today’s riddle…</T>
        : riddle === null ? <T variant="body" color={colors.meta} style={styles.top}>Today’s riddle will appear here when it is ready.</T>
        : !revealed ? <>
          <T variant="quote" style={styles.top}>Before you go further, can you answer this?</T>
          <T variant="meta" style={{ marginTop: S.xs, fontSize: Z.smallText }}>A Yakṣa tested Prince Yudhiṣṭhira with riddles. Here is one.</T>
          <T variant="display" style={{ marginTop: S.input }}>{riddle.question}</T>
        </> : <>
          <T variant="item" color={colors.meta} style={{ marginTop: S.md }}>{riddle.question}</T>
          {riddle.correct === false ? <ChoiceGrid choices={choices} columns={2} style={{ marginTop: S.row }} state={{ wrong: riddle.choice, right: riddle.answer }} /> : null}
          <RiddleReveal riddle={riddle} size="display" />
          {riddle.correct === true ? <T variant="body" color={colors.meta} style={{ marginTop: S.header }}>A new riddle comes each day, with the story it is from.</T> : null}
        </>}
    </ScrollView>
    {host}
  </Screen>;
}
const styles = StyleSheet.create({
  content: { paddingTop: S.gutter + S.xxs, paddingHorizontal: S.gutter + S.xs, paddingBottom: S.gutter },
  top: { marginTop: S.lg }, show: { alignItems: 'center', marginTop: -S.sm },
});
