import { Redirect } from 'expo-router';

/** Retired in v17: seva cards live on the Sangha tab. */
export default function SevaRedirect() {
  return <Redirect href="/(tabs)/sangha" />;
}
