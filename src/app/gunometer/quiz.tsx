import { Redirect } from 'expo-router';

import { useSession } from '@/data';
import { GunaQuiz } from '@/features/gunometer/v17/GunaQuiz';

/** D8-G (confirmed): the questionnaire needs an account; guests see the sign-in invitation instead. */
export default function GunometerQuizRoute() {
  const { canUsePersonalFeatures } = useSession();
  return canUsePersonalFeatures ? <GunaQuiz /> : <Redirect href="/gunometer/intro" />;
}
