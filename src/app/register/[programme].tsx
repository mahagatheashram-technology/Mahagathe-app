import { useLocalSearchParams } from 'expo-router';

import { ProgrammeRegisterScreen } from '@/features/sangha/v17/forms';

export default function ProgrammeRegisterRoute() {
  const { programme } = useLocalSearchParams<{ programme: string }>();
  return <ProgrammeRegisterScreen programmeId={programme ?? ''} />;
}
