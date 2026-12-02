import { Redirect } from 'expo-router';

/** Retired in v17 (the Vākyam catalogue). Search is the nearest screen. */
export default function Teachings() {
  return <Redirect href="/search" />;
}
