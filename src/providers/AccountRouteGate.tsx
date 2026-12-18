import { Redirect, useSegments } from 'expo-router';
import type { ReactNode } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { useOnboarding, useOnboardingCarryOver, useProfile, useSession } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';

/** Routes a first-time visitor may open before onboarding has been seen. */
const OPEN = __DEV__
  ? ['welcome', 'onboarding', 'sign-in', 'riddle', 'about', 'lineage', 'setup', 'dev']
  : ['welcome', 'onboarding', 'sign-in', 'riddle', 'about', 'lineage', 'setup'];
/**
 * v17 rules. Guests can use Home, Practice, Wisdom and the riddle, so the only gates are:
 * first launch goes to Welcome, and a signed-in account with no age band goes to the Age step.
 */
export function AccountRouteGate({ children }: { children: ReactNode }) {
  const { status } = useSession(); const profile = useProfile(); const onboarding = useOnboarding();
  const segments = useSegments(); const { colors } = useTheme();
  useOnboardingCarryOver();
  if (status === 'loading' || !onboarding) return <View style={{ flex: 1, backgroundColor: colors.ground, justifyContent: 'center' }}><ActivityIndicator accessibilityLabel="Loading" color={colors.actionRed} /></View>;
  const top = (segments[0] as string | undefined) ?? '';
  if (!__DEV__ && top === 'dev') return <Redirect href="/(tabs)" />;
  if (!onboarding.seen && status === 'signedOut' && top && !OPEN.includes(top)) return <Redirect href="/welcome" />;
  if (status === 'signedIn' && profile && !profile.ageBand && top && top !== 'onboarding' && top !== 'sign-in' && (!__DEV__ || top !== 'dev')) return <Redirect href="/onboarding/age" />;
  return <>{children}</>;
}
