/**
 * Sign in with Apple is native on iOS only (appleNative.ios.ts). Android and web offer Google and email,
 * so every call here reports Apple as unavailable.
 */
export type AppleCredential = { user: string; identityToken: string; givenName?: string | null; familyName?: string | null };
export type AppleCodeResult = { status: 'ok'; authorizationCode: string } | { status: 'skipped'; reason: string };

export const appleSignInAvailable = async (): Promise<boolean> => false;
export async function appleSignInCredential(): Promise<AppleCredential> { throw new Error('Sign in with Apple is only on iOS.'); }
/** Apple authorization codes are only available natively on iOS; elsewhere deletion goes on without one. */
export const appleAuthorizationCode = async (_expectedUser: string | null | undefined): Promise<AppleCodeResult> => ({ status: 'skipped', reason: 'unsupported_platform' });
export const appleCredentialRevoked = async (_user: string): Promise<boolean> => false;
export const onAppleRevoked = (_listener: () => void): (() => void) => () => {};
