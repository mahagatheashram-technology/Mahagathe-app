import { useUser } from '@clerk/clerk-expo';
import { useEffect } from 'react';
import { AppState, Platform } from 'react-native';

import { findAppleAccount, isAppleCredentialWatchPaused } from '../data/appleSignIn';
import { appleCredentialRevoked, onAppleRevoked } from '../data/appleNative';
import { useLiveSession } from './LiveSessionProvider';

/**
 * Apple asks apps to honour a revoked Sign in with Apple credential: when the person stops using their Apple
 * Account with Mahagathe (Settings › Apple Account › Sign in with Apple), sign out on launch or return.
 * iOS only; renders nothing.
 */
export function AppleCredentialWatcher() {
  const { isSignedIn, signOut } = useLiveSession();
  const { user } = useUser();
  const appleUser = findAppleAccount(user?.externalAccounts)?.providerUserId ?? null;
  useEffect(() => {
    if (Platform.OS !== 'ios' || !isSignedIn || !appleUser) return;
    let cancelled = false;
    const leave = () => { if (!cancelled && !isAppleCredentialWatchPaused()) void signOut().catch(() => { /* Next launch tries again. */ }); };
    const check = async () => { if (await appleCredentialRevoked(appleUser)) leave(); };
    void check();
    const appState = AppState.addEventListener('change', next => { if (next === 'active') void check(); });
    const stop = onAppleRevoked(leave);
    return () => { cancelled = true; appState.remove(); stop(); };
  }, [appleUser, isSignedIn, signOut]);
  return null;
}
