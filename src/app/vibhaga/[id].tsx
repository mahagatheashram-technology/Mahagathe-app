import { Redirect } from 'expo-router';

/** Retired in v17 until the vibhāga pages are designed: seva cards on Sangha open a placeholder sheet. */
export default function VibhagaRedirect() {
  return <Redirect href="/(tabs)/sangha" />;
}
