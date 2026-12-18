import { Redirect, Stack } from 'expo-router';

/** Design galleries for development only. Release builds (testers and the store) send these links Home. */
export default function DevLayout() {
  if (!__DEV__) return <Redirect href="/" />;
  return <Stack screenOptions={{ headerShown: false }} />;
}
