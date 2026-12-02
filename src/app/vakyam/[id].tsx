import { useLocalSearchParams } from 'expo-router';

import { VakyamScreen } from '@/features/wisdom/v17/VakyamScreen';

export default function VakyamRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <VakyamScreen key={id} vakyamId={id ?? ''} />;
}
