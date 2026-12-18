import { useLocalSearchParams, useRouter } from 'expo-router';
import { ScrollView, StyleSheet } from 'react-native';

import { BottomActions, Button, FocusHeader, Screen, T } from '@/components/ui/v17';
import { useOnboarding, useRiddle } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Size as Z, v17Space as S } from '@/theme/tokens';
import { ChoiceGrid } from './ChoiceGrid';
import { RiddleReveal } from './RiddleReveal';
import { useShareRiddle } from './useShareRiddle';

/** /riddle/[date]?from=Name: a friend's challenge, playable without an account. */
export default function FriendLanding() {
  const router = useRouter(); const { colors } = useTheme(); const onboarding = useOnboarding();
  const { from } = useLocalSearchParams<{ from?: string }>();
  const { riddle, answer } = useRiddle(); const { share, host } = useShareRiddle(riddle);
  const friend = from?.trim().slice(0, 40);
  const leave = () => { onboarding?.setSeen(true); router.replace('/(tabs)'); };
  const revealed = !!riddle?.revealed;
  return <Screen place="home" scroll={false} footer={riddle ? revealed ? <BottomActions>
    <Button label="Continue" onPress={leave} />
    <Button label="Challenge a friend" kind="secondary" icon="share" onPress={share} />
  </BottomActions> : <BottomActions note={`Answer to see if you match ${friend ?? 'your friend'}. Then a new riddle comes each day in Mahagathe, free.`}>
    <ChoiceGrid choices={riddle.choices.map(c => ({ value: c, label: c }))} onChange={choice => { void answer(choice); }} />
  </BottomActions> : null}>
    <FocusHeader left="none" />
    <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {friend ? <T variant="meta" color={colors.meta} style={{ fontFamily: fonts.uiSemibold }}>{friend} challenged you</T> : null}
      <T variant="eyebrow" style={{ marginTop: S.input }}>Today’s riddle from the Mahābhārata</T>
      {riddle === undefined ? <T variant="meta" style={styles.top}>Loading today’s riddle…</T>
        : riddle === null ? <T variant="body" color={colors.meta} style={styles.top}>Today’s riddle will appear here when it is ready.</T>
        : !revealed ? <>
          {riddle.yaksha !== false ? <T variant="meta" style={{ marginTop: S.xs, fontSize: Z.smallText }}>A Yakṣa tested Prince Yudhiṣṭhira with riddles. Here is one.</T> : null}
          <T variant="display" style={{ marginTop: S.row }}>{riddle.question}</T>
        </> : <>
          <T variant="item" color={colors.meta} style={{ marginTop: S.md }}>{riddle.question}</T>
          {riddle.correct === false ? <ChoiceGrid choices={riddle.choices.map(c => ({ value: c, label: c }))} columns={2} style={{ marginTop: S.row }} state={{ wrong: riddle.choice, right: riddle.answer }} /> : null}
          <RiddleReveal riddle={riddle} size="display" />
        </>}
    </ScrollView>
    {host}
  </Screen>;
}
const styles = StyleSheet.create({ content: { paddingTop: S.gutter + S.xxs, paddingHorizontal: S.gutter + S.xs, paddingBottom: S.gutter }, top: { marginTop: S.lg } });
