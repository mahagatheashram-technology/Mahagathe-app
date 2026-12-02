import { useLocalSearchParams } from 'expo-router';

import { SeriesScreen } from '@/features/wisdom/v17/SeriesScreen';

export default function SeriesRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <SeriesScreen key={id} seriesId={id ?? ''} />;
}
