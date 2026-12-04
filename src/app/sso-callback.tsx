import { useRouter } from 'expo-router';
import { useEffect } from 'react';

/**
 * Google and Apple return here (mahagathe://sso-callback, or exp://…/--/sso-callback in Expo Go).
 * The browser sheet already handed the result to Clerk, so this only steps out of the way.
 */
export default function SsoCallback() {
  const router = useRouter();
  useEffect(() => { if (router.canGoBack()) router.back(); else router.replace('/(tabs)'); }, [router]);
  return null;
}
