import { Redirect } from 'expo-router';

/** Retired in v17: old saved links land on Search. */
export default function WisdomTheme() {
  return <Redirect href="/search" />;
}
