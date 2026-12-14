import { Redirect } from 'expo-router';
import type { ReactNode } from 'react';

import { usePracticeAccess, useSession, type MeditationPractice } from '@/data';

/**
 * ACC-01 / ACC-04 / ACC-06: Samatha practice and the Mandala are for signed-in members. A direct link from an
 * Explorer lands on Practice (which explains and offers sign-in) instead of the player or the lamps.
 * Round 2 (R2-MED-01/03): with `practice`, the member also needs staff approval for that practice; until then
 * Practice shows their registration state. The server refuses audio and Mandala writes either way.
 * Nothing is decided while the session or access is still loading.
 */
export function MembersOnly({ children, practice }: { children: ReactNode; practice?: MeditationPractice }) {
  const { status, canUsePersonalFeatures } = useSession();
  const access = usePracticeAccess();
  if (status === 'loading') return null;
  if (!canUsePersonalFeatures) return <Redirect href="/(tabs)/practice" />;
  if (!practice) return children;
  const state = access[practice];
  if (state === 'loading') return null;
  return state === 'approved' ? children : <Redirect href="/(tabs)/practice" />;
}
