import PlayerScreen from '@/features/practice/PlayerScreen';
import { MembersOnly } from '@/features/signin/MembersOnly';

/** Members only (Release 1 feedback, ACC-01 / ACC-04). */
export default function PlayerRoute() {
  return <MembersOnly><PlayerScreen /></MembersOnly>;
}
