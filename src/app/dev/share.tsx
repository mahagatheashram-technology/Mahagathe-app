import { useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

import { riddleChoices, type Riddle } from '@/data';
import { ShareAnswerCard, ShareQuestionCard } from '@/features/riddle/ShareCards';
import { v17Area, v17Space as S } from '@/theme/tokens';

/** Preview of the two share images: /dev/share?kind=question|answer. They stay light in both modes. */
const riddle: Riddle = { id: 'yaksha-wind', dayKey: '2026-11-18', question: 'What is swifter than the wind?', answer: 'The mind', choices: riddleChoices({ id: 'yaksha-wind', answer: 'The mind', distractors: ['Time', 'A rumour', 'An arrow'] }),
  source: 'Mahabharata, Āraṇyaka Parva 3.297', meaning: 'Nothing outruns a thought.', choice: null, revealed: true, correct: true };
export default function ShareGallery() {
  const { kind = 'question' } = useLocalSearchParams<{ kind?: string }>();
  return <View style={{ flex: 1, backgroundColor: v17Area.share.backdrop, alignItems: 'center', justifyContent: 'center', paddingVertical: S.gutter + S.xs }}>
    {kind === 'answer' ? <ShareAnswerCard riddle={riddle} /> : <ShareQuestionCard riddle={riddle} />}
  </View>;
}
