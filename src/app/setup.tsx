import { Redirect } from 'expo-router';

/** v14 route kept as a redirect: setup is now the onboarding flow. */
export default function SetupRedirect() { return <Redirect href="/onboarding/name" />; }
