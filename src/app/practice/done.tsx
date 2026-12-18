import AfterPracticeScreen from '@/features/practice/AfterPracticeScreen';
import { MembersOnly } from '@/features/signin/MembersOnly';

/** Members only (Release 1 feedback, ACC-01 / ACC-04), with Samatha access approved (Round 2, R2-MED-01). */
export default function AfterPracticeRoute() {
  return <MembersOnly practice="samatha"><AfterPracticeScreen /></MembersOnly>;
}
