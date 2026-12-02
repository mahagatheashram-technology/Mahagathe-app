import { Redirect } from 'expo-router';

/** v14 route kept as a redirect: the result now lives at /gunometer/result. */
export default function GunometerIndex() {
  return <Redirect href="/gunometer/result" />;
}
