import { useLocalSearchParams } from 'expo-router';

import { EpisodeScreen } from '@/features/wisdom/v17/EpisodeScreen';

export default function EpisodeRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EpisodeScreen key={id} episodeId={id ?? ''} />;
}
