import { useLocalSearchParams } from 'expo-router';

import { ProgrammeScreen } from '@/features/sangha/v17/ProgrammeScreen';

export default function ProgrammeRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <ProgrammeScreen id={id} />;
}
