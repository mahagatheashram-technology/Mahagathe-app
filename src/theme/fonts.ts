import { Eczar_400Regular } from '@expo-google-fonts/eczar/400Regular';
import { Eczar_500Medium } from '@expo-google-fonts/eczar/500Medium';
import { Eczar_600SemiBold } from '@expo-google-fonts/eczar/600SemiBold';
import { Eczar_700Bold } from '@expo-google-fonts/eczar/700Bold';
import { Mukta_400Regular } from '@expo-google-fonts/mukta/400Regular';
import { Mukta_500Medium } from '@expo-google-fonts/mukta/500Medium';
import { Mukta_600SemiBold } from '@expo-google-fonts/mukta/600SemiBold';
import { Mukta_700Bold } from '@expo-google-fonts/mukta/700Bold';
import { useFonts } from 'expo-font';

/** Called by the root layout before rendering any route. */
export function useAppFonts() {
  const [loaded, error] = useFonts({ Eczar_400Regular, Eczar_500Medium, Eczar_600SemiBold, Eczar_700Bold,
    Mukta_400Regular, Mukta_500Medium, Mukta_600SemiBold, Mukta_700Bold });
  return loaded || !!error;
}
