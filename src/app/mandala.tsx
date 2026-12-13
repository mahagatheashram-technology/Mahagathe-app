import MandalaScreen from '@/features/practice/MandalaScreen';
import { MembersOnly } from '@/features/signin/MembersOnly';

/** Members only (Release 1 feedback, ACC-01 / ACC-04). */
export default function MandalaRoute() {
  return <MembersOnly><MandalaScreen /></MembersOnly>;
}
