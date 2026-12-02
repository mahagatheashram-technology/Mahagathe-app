import { Redirect, useLocalSearchParams } from 'expo-router';

/** Retired in v17: programmes live at /programme/[id]. */
export default function PathwayRedirect() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <Redirect href={{ pathname: '/programme/[id]', params: { id } }} />;
}
