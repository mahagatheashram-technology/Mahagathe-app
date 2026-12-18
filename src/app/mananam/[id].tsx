import { useLocalSearchParams } from 'expo-router';

import { MananamScreen } from '@/features/wisdom/v17/MananamScreen';

export default function MananamRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <MananamScreen key={id} vakyamId={id ?? ''} />;
}
