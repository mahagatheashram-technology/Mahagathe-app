import { useContinueReading, useEpisode, useGreeting, useHomeLamps, useOnboarding, useProfile, useRiddle, useTodayLabel, useTodayVakyam } from '@/data';
import { HomeView } from './HomeView';

/** The Home tab: hooks in, HomeView out. Every state (loading, first day, lamp N, done, riddle revealed) is HomeView's. Only the device store gates the whole page; the word and the riddle show their own skeletons, so the page fills in section by section. */
export default function HomeScreen() {
  const profile = useProfile(); const onboarding = useOnboarding();
  const { riddle, answer } = useRiddle(); const word = useTodayVakyam();
  const reading = useContinueReading(); const episode = useEpisode(reading?.episode.id);
  const lamps = useHomeLamps(); const greeting = useGreeting(); const dateLabel = useTodayLabel();
  const name = profile?.displayName?.trim() || onboarding?.name;
  return <HomeView loading={!onboarding} name={name} greeting={greeting} dateLabel={dateLabel} lamps={lamps}
    word={word ? { id: word.id, text: word.text } : word} riddle={riddle} onAnswer={choice => { void answer(choice); }}
    reading={reading ? { id: reading.episode.id, title: reading.episode.title, mark: reading.episode.seasonDevanagari, number: reading.episode.number, total: episode?.totalInSeason } : reading} />;
}
