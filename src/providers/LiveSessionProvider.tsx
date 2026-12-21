import { useAuth, useSignIn, useSignUp, useSSO } from '@clerk/clerk-expo';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { useConvexAuth, useMutation, useQuery } from 'convex/react';
import { Platform } from 'react-native';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

import { api } from '../../convex/_generated/api';
import { AppText, Button, Screen } from '../components/ui';
import type { AuthProvider, Profile, SessionStatus, Session } from '../data/types';
import { canUsePersonalFeatures } from '../data/session';
import { phoneWithCountryCode } from '../data/phone';
import { normaliseEmail } from '../data/email';
import { appleNameForSignUp, AppleSignInError, isAppleRequestCancelled, isClerkParamRejection } from '../data/appleSignIn';
import { appleSignInCredential } from '../data/appleNative';

// Lets the web build close the OAuth popup; a no-op on iOS and Android.
WebBrowser.maybeCompleteAuthSession();

type Flow = { channel: 'phone' | 'email'; step: 'signIn' | 'signUp' };
const MISSING_REQUIREMENTS = 'Clerk wants more details for this account. Check the sign-up settings in the Clerk dashboard.';
function hasClerkCode(error: unknown, code: string) {
  const errors = typeof error === 'object' && error !== null && 'errors' in error ? error.errors : null;
  return Array.isArray(errors) && errors.some((e: unknown) => typeof e === 'object' && e !== null && 'code' in e && e.code === code);
}

export type LiveSession = Session & { profile: Profile | null | undefined };
const SessionContext = createContext<LiveSession | null>(null);

/** One auth/OTP state shared by every hook; bootstrap also covers restored sessions. */
export function LiveSessionProvider({ children }: { children: ReactNode }) {
  const auth = useAuth();
  const { isLoading, isAuthenticated } = useConvexAuth();
  const signInState = useSignIn();
  const signUpState = useSignUp();
  const upsert = useMutation(api.profiles.upsertFromIdentity);
  const profile = useQuery(api.profiles.me, isAuthenticated ? {} : 'skip');
  const [guest, setGuest] = useState(false);
  const [bootstrapError, setBootstrapError] = useState<Error | null>(null);
  const { startSSOFlow } = useSSO();
  const flow = useRef<Flow | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    if (!isAuthenticated) return;
    let cancelled = false;
    void upsert({}).catch((error: unknown) => {
      if (!cancelled) setBootstrapError(error instanceof Error ? error : new Error('Account setup failed.'));
    });
    return () => { cancelled = true; };
  }, [isAuthenticated, auth.userId, upsert]);

  /** Sign in if the identifier exists, otherwise sign up; either way Clerk sends one code. */
  const startCode = useCallback(async (channel: 'phone' | 'email', identifier: string) => {
    if (busy.current) return;
    if (!signInState.isLoaded || !signUpState.isLoaded) throw new Error('Authentication is still loading.');
    busy.current = true;
    flow.current = null;
    try {
      try {
        const attempt = await signInState.signIn.create({ identifier });
        if (channel === 'phone') {
          const factor = attempt.supportedFirstFactors?.find(f => f.strategy === 'phone_code');
          if (!factor || factor.strategy !== 'phone_code') throw new Error('Phone code sign-in is unavailable for this account.');
          await signInState.signIn.prepareFirstFactor({ strategy: 'phone_code', phoneNumberId: factor.phoneNumberId });
        } else {
          const factor = attempt.supportedFirstFactors?.find(f => f.strategy === 'email_code');
          if (!factor || factor.strategy !== 'email_code') throw new Error('Email code sign-in is unavailable for this account.');
          await signInState.signIn.prepareFirstFactor({ strategy: 'email_code', emailAddressId: factor.emailAddressId });
        }
        flow.current = { channel, step: 'signIn' };
      } catch (error: unknown) {
        // Only an unknown identifier starts sign-up; rate limits and invalid
        // identifiers must remain errors rather than creating a different flow.
        if (!hasClerkCode(error, 'form_identifier_not_found')) throw error;
        if (channel === 'phone') {
          await signUpState.signUp.create({ phoneNumber: identifier });
          await signUpState.signUp.preparePhoneNumberVerification({ strategy: 'phone_code' });
        } else {
          await signUpState.signUp.create({ emailAddress: identifier });
          await signUpState.signUp.prepareEmailAddressVerification({ strategy: 'email_code' });
        }
        flow.current = { channel, step: 'signUp' };
      }
    } finally { busy.current = false; }
  }, [signInState, signUpState]);
  const sendOtp = useCallback((input: string) => startCode('phone', phoneWithCountryCode(input)), [startCode]);
  const sendEmailCode = useCallback((input: string) => startCode('email', normaliseEmail(input)), [startCode]);

  const finish = useCallback(async (sessionId: string, setActive = signInState.setActive) => {
    if (!setActive) throw new Error('Authentication is still loading.');
    await setActive({ session: sessionId });
    setGuest(false);
    setBootstrapError(null);
    flow.current = null;
  }, [signInState.setActive]);

  const verifyOtp = useCallback(async (code: string) => {
    if (busy.current || !/^\d{6}$/.test(code)) return false;
    const current = flow.current;
    if (!signInState.isLoaded || !signUpState.isLoaded || !current) throw new Error('Request a code first.');
    busy.current = true;
    try {
      const strategy = current.channel === 'phone' ? 'phone_code' : 'email_code';
      let result;
      try {
        result = current.step === 'signIn'
          ? await signInState.signIn.attemptFirstFactor({ strategy, code })
          : current.channel === 'phone'
            ? await signUpState.signUp.attemptPhoneNumberVerification({ code })
            : await signUpState.signUp.attemptEmailAddressVerification({ code });
      } catch (error: unknown) {
        if (hasClerkCode(error, 'form_code_incorrect')) return false;
        throw error;
      }
      if (result.status !== 'complete' || !result.createdSessionId) throw new Error(MISSING_REQUIREMENTS);
      await finish(result.createdSessionId);
      return true;
    } finally { busy.current = false; }
  }, [signInState, signUpState, finish]);

  /**
   * Native Sign in with Apple (iOS): Apple's identity token goes to Clerk as `oauth_token_apple`. A new person
   * is moved to sign-up with the name Apple shared (it is shared only once). Age and phone come after, through
   * the same onboarding as every account (AccountRouteGate).
   */
  const signInWithApple = useCallback(async () => {
    if (!signInState.isLoaded || !signUpState.isLoaded) throw new Error('Authentication is still loading.');
    let credential;
    try { credential = await appleSignInCredential(); }
    catch (error: unknown) { if (isAppleRequestCancelled(error)) return 'cancelled' as const; throw error; }
    const attempt = await signInState.signIn.create({ strategy: 'oauth_token_apple', token: credential.identityToken });
    if (attempt.firstFactorVerification?.status === 'transferable') {
      const name = appleNameForSignUp({ givenName: credential.givenName, familyName: credential.familyName });
      let created;
      try { created = await signUpState.signUp.create({ transfer: true, ...name }); }
      catch (error: unknown) {
        // Name fields switched off in Clerk: never block sign-up on them.
        if (!Object.keys(name).length || !isClerkParamRejection(error)) throw error;
        created = await signUpState.signUp.create({ transfer: true });
      }
      if (created.status !== 'complete' || !created.createdSessionId)
        throw new AppleSignInError('Your account needs more details before it can be created. Please continue with Google or email.');
      await finish(created.createdSessionId, signUpState.setActive);
      return 'complete' as const;
    }
    if (attempt.status === 'complete' && attempt.createdSessionId) { await finish(attempt.createdSessionId); return 'complete' as const; }
    if (attempt.status === 'needs_second_factor')
      throw new AppleSignInError('This account needs an extra verification step the app does not support yet. Please sign in the way you set it up.');
    throw new AppleSignInError('Apple sign-in didn’t finish. Please try again.');
  }, [signInState, signUpState, finish]);

  const signInWithProvider = useCallback(async (provider: AuthProvider) => {
    if (busy.current) return 'cancelled' as const;
    busy.current = true;
    try {
      if (provider === 'apple' && Platform.OS === 'ios') return await signInWithApple();
      const { createdSessionId, setActive, authSessionResult } = await startSSOFlow({
        strategy: provider === 'google' ? 'oauth_google' : 'oauth_apple',
        // In Expo Go this is exp://…/--/sso-callback; in a build, mahagathe://sso-callback.
        redirectUrl: AuthSession.makeRedirectUri({ path: 'sso-callback' }),
      });
      if (createdSessionId) { await finish(createdSessionId, setActive); return 'complete' as const; }
      // The browser came back but Clerk still wants more (for example a required phone number).
      if (authSessionResult?.type === 'success') throw new Error(MISSING_REQUIREMENTS);
      return 'cancelled' as const;
    } finally { busy.current = false; }
  }, [startSSOFlow, finish, signInWithApple]);

  const signOut = useCallback(async () => {
    await auth.signOut();
    setGuest(false);
    setBootstrapError(null);
    flow.current = null;
  }, [auth]);
  const continueAsGuest = useCallback(() => setGuest(true), []);
  if (bootstrapError && !guest) return <Screen contentStyle={{ padding: 24, gap: 16, justifyContent: 'center' }}>
    <AppText>We could not load your account. Please try again.</AppText>
    <Button label="Try again" onPress={() => { setBootstrapError(null); void upsert({}).catch((e: unknown) => setBootstrapError(e instanceof Error ? e : new Error('Account setup failed.'))); }} />
    <Button label="Explore as a guest" variant="quiet" onPress={continueAsGuest} />
  </Screen>;
  const status: SessionStatus = guest ? 'guest'
    : !auth.isLoaded || isLoading || (auth.isSignedIn && (!isAuthenticated || !profile)) ? 'loading'
      : auth.isSignedIn ? 'signedIn' : 'signedOut';
  const visibleProfile = guest || !auth.isSignedIn ? null : profile;
  return (
    <SessionContext.Provider value={{ status, isSignedIn: status === 'signedIn', canUsePersonalFeatures: canUsePersonalFeatures(status, visibleProfile), profile: visibleProfile, sendOtp, sendEmailCode, verifyOtp, signInWithProvider, signOut, continueAsGuest }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useLiveSession() {
  const value = useContext(SessionContext);
  if (!value) throw new Error('Live hooks require AppProviders.');
  return value;
}
