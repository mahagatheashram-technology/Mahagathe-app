import { useLocalSearchParams } from 'expo-router';

import { EventScreen } from '@/features/sangha/v17/EventScreen';

export default function EventRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <EventScreen id={id} />;
}
