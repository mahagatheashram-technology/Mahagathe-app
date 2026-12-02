import { usePathname, useRouter } from 'expo-router';
import { useCallback } from 'react';

import { isLiveBackend, useSession } from '@/data';

/**
 * Registering, enrolling and monthly giving need an account (PRD v0.6 §4). Returns a check: `true` means go ahead,
 * `false` means the `/sign-in` sheet was opened with `returnTo` set to this screen, so the person can repeat the action.
 * With no keys (mock mode) the person counts as signed in so every screen can be tried.
 */
export function useAccountGate() {
  const router = useRouter();
  const pathname = usePathname();
  const { canUsePersonalFeatures } = useSession();
  return useCallback(() => {
    if (!isLiveBackend || canUsePersonalFeatures) return true;
    router.push({ pathname: '/sign-in', params: { returnTo: pathname } });
    return false;
  }, [canUsePersonalFeatures, pathname, router]);
}
