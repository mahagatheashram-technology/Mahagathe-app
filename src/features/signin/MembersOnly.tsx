import { Redirect } from 'expo-router';
import type { ReactNode } from 'react';

import { useSession } from '@/data';

/**
 * ACC-01 / ACC-04 / ACC-06: Samatha practice and the Mandala are for signed-in members. A direct link from an
 * Explorer lands on Practice (which explains and offers sign-in) instead of the player or the lamps.
 * Nothing is decided while the session is still loading.
 */
export function MembersOnly({ children }: { children: ReactNode }) {
  const { status, canUsePersonalFeatures } = useSession();
  if (status === 'loading') return null;
  return canUsePersonalFeatures ? children : <Redirect href="/(tabs)/practice" />;
}
