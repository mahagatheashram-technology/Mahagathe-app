import { useLocalSearchParams } from 'expo-router';

import { RegisterScreen } from '@/features/sangha/v17/RegisterScreen';

export default function RegisterRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <RegisterScreen id={id} />;
}
