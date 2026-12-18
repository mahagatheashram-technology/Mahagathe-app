import { useRouter } from 'expo-router';
import { useCallback } from 'react';

import { useSession } from '@/data';
import { href } from '@/features/nav';

/** Pass `then` (a route) to any sign-in route and the person returns to it after signing in. */
export function useFinishSignIn(then?: string) {
  const router = useRouter();
  return useCallback(() => {
    // After Google the stack may already be reset by the sso-callback route; only dismiss what is there.
    if (router.canDismiss()) router.dismissAll();
    if (then) router.push(href(then)); else router.replace('/(tabs)');
  }, [router, then]);
}
/**
 * Guests can use Home, Practice, Wisdom and the riddle. Registering, enrolling, monthly giving and syncing lamps
 * need an account: `gate(action, then)` runs the action, or opens the sign-in sheet and returns to `then`.
 */
export function useRequireAccount() {
  const router = useRouter(); const { canUsePersonalFeatures } = useSession();
  return useCallback((action: () => void, then?: string, reason?: 'register' | 'enrol' | 'give' | 'lamps') => () => {
    if (canUsePersonalFeatures) action(); else router.push({ pathname: '/sign-in', params: { ...(then ? { then } : {}), ...(reason ? { reason } : {}) } });
  }, [canUsePersonalFeatures, router]);
}
/** "98860 44120" */
export const formatPhone = (digits: string) => digits.length > 5 ? `${digits.slice(0, 5)} ${digits.slice(5)}` : digits;
