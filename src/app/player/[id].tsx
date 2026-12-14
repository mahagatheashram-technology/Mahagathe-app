import { useLocalSearchParams } from 'expo-router';

import PlayerScreen from '@/features/practice/PlayerScreen';
import { MembersOnly } from '@/features/signin/MembersOnly';

/** Members only (Release 1 feedback, ACC-01 / ACC-04), with that practice's access approved (Round 2, R2-MED-01/03). */
export default function PlayerRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <MembersOnly practice={id === 'dhyanbhaari' ? 'dhyanbhaari' : 'samatha'}><PlayerScreen /></MembersOnly>;
}
