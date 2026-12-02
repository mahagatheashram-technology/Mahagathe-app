import { useLocalSearchParams } from 'expo-router';

import { EnrolDoneScreen } from '@/features/sangha/v17/EnrolDoneScreen';

export default function EnrolDoneRoute() {
  const { programme } = useLocalSearchParams<{ programme: string }>();
  return <EnrolDoneScreen programmeId={programme} />;
}
