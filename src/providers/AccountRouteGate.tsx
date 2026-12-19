import { Redirect, usePathname, useSegments, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { isMinor, useOnboarding, useOnboardingCarryOver, useProfile, useSession } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';

/** Routes a first-time visitor may open before onboarding has been seen. */
const OPEN = __DEV__
  ? ['welcome', 'onboarding', 'sign-in', 'riddle', 'about', 'lineage', 'setup', 'dev']
  : ['welcome', 'onboarding', 'sign-in', 'riddle', 'about', 'lineage', 'setup'];
/**
 * v17 rules. Guests can use Home, Practice, Wisdom and the riddle, so the only gates are:
 * first launch goes to Welcome, a signed-in account with no age band goes to the Age step, and a
 * signed-in adult with no mobile on file goes to the Phone step, then back to where they were going.
 */
export function AccountRouteGate({ children }: { children: ReactNode }) {
  const { status } = useSession(); const profile = useProfile(); const onboarding = useOnboarding();
  const segments = useSegments(); const pathname = usePathname(); const { colors } = useTheme();
  useOnboardingCarryOver();
  if (status === 'loading' || !onboarding) return <View style={{ flex: 1, backgroundColor: colors.ground, justifyContent: 'center' }}><ActivityIndicator accessibilityLabel="Loading" color={colors.actionRed} /></View>;
  const top = (segments[0] as string | undefined) ?? '';
  if (!__DEV__ && top === 'dev') return <Redirect href="/(tabs)" />;
  if (!onboarding.seen && status === 'signedOut' && top && !OPEN.includes(top)) return <Redirect href="/welcome" />;
  if (status === 'signedIn' && profile && !profile.ageBand && top && top !== 'onboarding' && top !== 'sign-in' && (!__DEV__ || top !== 'dev')) return <Redirect href="/onboarding/age" />;
  const flow = top === 'onboarding' || top === 'sign-in' || top === 'sso-callback' || (__DEV__ && top === 'dev');
  if (status === 'signedIn' && profile?.ageBand && !isMinor(profile.ageBand) && profile.hasPhone === false && top && !flow)
    return <Redirect href={`/onboarding/phone?next=${encodeURIComponent(pathname || '/')}` as Href} />;
  return <>{children}</>;
}
