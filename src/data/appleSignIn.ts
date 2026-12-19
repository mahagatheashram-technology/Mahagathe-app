/**
 * Sign in with Apple helpers shared by the sign-in sheet, the session provider and account deletion.
 * No React Native imports, so the node test runner can load this file.
 */

export const APPLE_PRIVATE_RELAY_DOMAIN = 'privaterelay.appleid.com';

/** An error whose message is safe to show the person as it is. */
export class AppleSignInError extends Error {
  constructor(message: string) { super(message); this.name = 'AppleSignInError'; }
}

/** Thrown when the person closes Apple's sheet during account deletion: nothing is deleted. */
export class AppleConfirmationCancelledError extends Error {
  constructor() { super('Account deletion was stopped before anything was deleted. To delete your account, confirm with Apple when asked.'); this.name = 'AppleConfirmationCancelledError'; }
}

type ShapedError = { code?: string; message?: string; paramName?: string };
function firstError(error: unknown): ShapedError {
  if (!error || typeof error !== 'object') return {};
  const e = error as { code?: unknown; message?: unknown; errors?: { code?: unknown; longMessage?: unknown; message?: unknown; meta?: { paramName?: unknown } }[] };
  const first = Array.isArray(e.errors) ? e.errors[0] : undefined;
  const code = first?.code ?? e.code; const message = first?.longMessage ?? first?.message ?? e.message; const paramName = first?.meta?.paramName;
  return { code: typeof code === 'string' ? code : undefined, message: typeof message === 'string' ? message : undefined, paramName: typeof paramName === 'string' ? paramName : undefined };
}

export const isAppleRequestCancelled = (error: unknown) => firstError(error).code === 'ERR_REQUEST_CANCELED';

/** Clerk rejects an attribute that is switched off (for example first and last name) with a `form_param_*` code. */
export function isClerkParamRejection(error: unknown): boolean {
  return firstError(error).code?.startsWith('form_param_') ?? false;
}

const UNAVAILABLE = 'Sign in with Apple isn’t available right now. Please continue with Google or email, or try again later.';
const NO_CONNECTION = 'Check your internet connection and try again.';

/** Calm copy for a failed Apple sign-in, or `cancelled` when the person closed Apple's sheet (show nothing then). */
export function describeAppleSignInError(error: unknown): 'cancelled' | string {
  if (error instanceof AppleSignInError) return error.message;
  const { code, message, paramName } = firstError(error);
  // The Apple connection is off in this Clerk instance: configuration, not the person's fault.
  if (code?.startsWith('form_param') && (paramName === 'strategy' || /\bstrategy\b/.test(message ?? ''))) return UNAVAILABLE;
  switch (code) {
    case 'ERR_REQUEST_CANCELED': return 'cancelled';
    case 'ERR_REQUEST_NOT_INTERACTIVE': case 'ERR_REQUEST_NOT_HANDLED': case 'ERR_REQUEST_UNKNOWN': case 'ERR_REQUEST_FAILED': case 'ERR_INVALID_RESPONSE':
      return 'Apple couldn’t complete the request. Make sure you’re signed in to your Apple Account in Settings, then try again, or continue with Google or email.';
    case 'authorization_invalid': case 'oauth_token_invalid': case 'oauth_token_verification_failed': case 'strategy_for_user_invalid':
      return UNAVAILABLE;
    case 'not_allowed_access': case 'sign_up_restricted': case 'not_allowed_to_sign_up':
      return 'We couldn’t create an account with this Apple Account. If you already have an account, sign in the way you did before.';
    case 'too_many_requests': case 'rate_limit_exceeded': return 'Too many attempts. Please wait a moment and try again.';
    case 'network_error': return NO_CONNECTION;
  }
  if (message && /network|offline|internet/i.test(message)) return NO_CONNECTION;
  return 'We could not sign you in with Apple. Please try again.';
}

export function isPrivateRelayEmail(email: string | null | undefined): boolean {
  return !!email && email.trim().toLowerCase().endsWith(`@${APPLE_PRIVATE_RELAY_DOMAIN}`);
}

/** Apple shares the name only on the very first authorization; forward whatever it gave. */
export function appleNameForSignUp(fullName: { givenName?: string | null; familyName?: string | null } | null | undefined): { firstName?: string; lastName?: string } {
  const firstName = fullName?.givenName?.trim(); const lastName = fullName?.familyName?.trim();
  return { ...(firstName ? { firstName } : {}), ...(lastName ? { lastName } : {}) };
}

/** Clerk's external account for Apple, if the person signed in with it. */
export function findAppleAccount<T extends { provider?: string | null }>(accounts: readonly T[] | null | undefined): T | undefined {
  return accounts?.find(a => a.provider === 'apple' || a.provider === 'oauth_apple');
}

let watchPauses = 0;
/** Account deletion revokes Apple first; pause the revoked-credential sign-out meanwhile. Returns the resume function. */
export function pauseAppleCredentialWatch(): () => void {
  watchPauses += 1; let resumed = false;
  return () => { if (resumed) return; resumed = true; watchPauses = Math.max(0, watchPauses - 1); };
}
export const isAppleCredentialWatchPaused = () => watchPauses > 0;
