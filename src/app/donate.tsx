import { Redirect, useLocalSearchParams } from 'expo-router';

/** Retired in v17: giving moved to /give. Keeps old links and the `purpose` hint working. */
export default function DonateRedirect() {
  const { purpose } = useLocalSearchParams<{ purpose?: string }>();
  return <Redirect href={purpose ? { pathname: '/give', params: { purpose } } : '/give'} />;
}
