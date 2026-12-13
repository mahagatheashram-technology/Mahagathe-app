import AfterPracticeScreen from '@/features/practice/AfterPracticeScreen';
import { MembersOnly } from '@/features/signin/MembersOnly';

/** Members only (Release 1 feedback, ACC-01 / ACC-04). */
export default function AfterPracticeRoute() {
  return <MembersOnly><AfterPracticeScreen /></MembersOnly>;
}
