import { useLocalSearchParams } from 'expo-router';

import { RegisteredScreen } from '@/features/sangha/v17/RegisteredScreen';

export default function RegisteredRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <RegisteredScreen id={id} />;
}
