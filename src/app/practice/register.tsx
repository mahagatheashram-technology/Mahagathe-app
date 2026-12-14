import { useLocalSearchParams } from 'expo-router';

import { MeditationRegisterScreen } from '@/features/practice/RegisterScreen';

export default function MeditationRegisterRoute() {
  const { practice } = useLocalSearchParams<{ practice?: string }>();
  return <MeditationRegisterScreen practice={practice === 'dhyanbhaari' ? 'dhyanbhaari' : 'samatha'} />;
}
