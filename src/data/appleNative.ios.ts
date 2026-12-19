import * as AppleAuthentication from 'expo-apple-authentication';
import * as Crypto from 'expo-crypto';

import { AppleConfirmationCancelledError, AppleSignInError, isAppleRequestCancelled } from './appleSignIn';
import type { AppleCodeResult, AppleCredential } from './appleNative';

export type { AppleCodeResult, AppleCredential } from './appleNative';

export const appleSignInAvailable = () => AppleAuthentication.isAvailableAsync().catch(() => false);

/** Apple's own sheet. Asks for the name and email; Apple shares the name only the first time. */
export async function appleSignInCredential(): Promise<AppleCredential> {
  const credential = await AppleAuthentication.signInAsync({
    requestedScopes: [AppleAuthentication.AppleAuthenticationScope.FULL_NAME, AppleAuthentication.AppleAuthenticationScope.EMAIL],
    nonce: Crypto.randomUUID(),
  });
  if (!credential.identityToken) throw new AppleSignInError('Apple didn’t finish signing you in. Please try again.');
  return { user: credential.user, identityToken: credential.identityToken, givenName: credential.fullName?.givenName, familyName: credential.fullName?.familyName };
}

/**
 * A fresh single-use code so the backend can revoke this app's Apple tokens before the account is deleted.
 * Closing the sheet throws (deletion stops with nothing deleted); every other problem is `skipped`, so Apple
 * can never block deletion.
 */
export async function appleAuthorizationCode(expectedUser: string | null | undefined): Promise<AppleCodeResult> {
  try {
    if (!(await AppleAuthentication.isAvailableAsync())) return { status: 'skipped', reason: 'unavailable' };
    const credential = await AppleAuthentication.signInAsync({ requestedScopes: [] });
    // A different Apple Account is signed in on this phone: never revoke someone else's.
    if (expectedUser && credential.user !== expectedUser) return { status: 'skipped', reason: 'different_apple_account' };
    if (!credential.authorizationCode) return { status: 'skipped', reason: 'missing_authorization_code' };
    return { status: 'ok', authorizationCode: credential.authorizationCode };
  } catch (error) {
    if (isAppleRequestCancelled(error)) throw new AppleConfirmationCancelledError();
    console.warn('Apple authorization for revocation failed', error);
    return { status: 'skipped', reason: 'apple_request_failed' };
  }
}

/** Only REVOKED counts: NOT_FOUND is normal when this phone uses a different Apple Account. */
export async function appleCredentialRevoked(user: string): Promise<boolean> {
  try { return (await AppleAuthentication.getCredentialStateAsync(user)) === AppleAuthentication.AppleAuthenticationCredentialState.REVOKED; }
  catch { return false; }
}

export function onAppleRevoked(listener: () => void): () => void {
  const subscription = AppleAuthentication.addRevokeListener(listener);
  return () => subscription.remove();
}
