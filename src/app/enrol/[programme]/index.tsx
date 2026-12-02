import { useLocalSearchParams } from 'expo-router';

import { EnrolScreen } from '@/features/sangha/v17/EnrolScreen';

export default function EnrolRoute() {
  const { programme } = useLocalSearchParams<{ programme: string }>();
  return <EnrolScreen programmeId={programme} />;
}
