import { useLocalSearchParams } from 'expo-router';

import { riddleChoices, type HomeLamps, type Riddle } from '@/data';
import { HomeView } from '@/features/home/HomeView';

/** Preview of every Home state with fixed data: /dev/home?state=home|first|done|loading|wrong|right|shown. */
const base: Riddle = { id: 'yaksha-wind', dayKey: '2026-11-18', question: 'What is swifter than the wind?', answer: 'The mind', choices: riddleChoices({ id: 'yaksha-wind', answer: 'The mind', distractors: ['Time', 'A rumour', 'An arrow'] }),
  source: 'Mahabharata, Āraṇyaka Parva 3.297', meaning: 'Nothing outruns a thought. Today, notice where yours runs before you follow it.', choice: null, revealed: false, correct: null };
export default function HomeStates() {
  const { state = 'home' } = useLocalSearchParams<{ state?: string }>();
  const lamps: HomeLamps = state === 'first' || state === 'first-answered' ? { lit: 0, todayDone: false, firstDay: true, practiceTitle: 'Samatha meditation' }
    : state === 'done' || state === 'right' ? { lit: 11, todayDone: true, firstDay: false, practiceTitle: 'Samatha meditation' } : { lit: 10, todayDone: false, firstDay: false, practiceTitle: 'Samatha meditation' };
  const riddle: Riddle = state === 'wrong' ? { ...base, choice: 'Time', revealed: true, correct: false } : state === 'done' || state === 'right' ? { ...base, choice: 'The mind', revealed: true, correct: true }
    : state === 'first-answered' ? { ...base, choice: 'The mind', revealed: true, correct: true } : base;
  return <HomeView loading={state === 'loading'} name="Arjun" greeting="Good evening" dateLabel="Wednesday, 18 November" lamps={lamps}
    word={{ id: 'vk-001', text: 'Steadiness in practice gives clarity in life.' }} riddle={riddle} onAnswer={() => {}}
    reading={{ id: 'adi-e3', title: 'The Churning of the Ocean', mark: 'आदि', number: 3, total: 10 }} />;
}
