import { Image, View } from 'react-native';

import { useTheme } from '@/theme/ThemeProvider';
import { v17Size as Z } from '@/theme/tokens';

const emblem = require('../../../../assets/brand/mahagathe-emblem-v17.png');
const light = require('../../../../assets/brand/mahagathe-wordmark.png');
const dark = require('../../../../assets/brand/mahagathe-wordmark-dark.png');
export function Emblem({ size = Z.emblem }: { size?: number }) {
  return <Image source={emblem} accessibilityLabel="Mahagathe emblem" style={{ height: size, width: size * Z.emblemAspect }} resizeMode="contain" />;
}
export function Wordmark({ height = Z.wordmark, cream = false }: { height?: number; cream?: boolean }) {
  const { mode } = useTheme();
  const source = cream || mode === 'dark' ? dark : light;
  const imageHeight = height * Z.wordmarkTail; const width = imageHeight * Z.wordmarkAspect;
  // The box keeps the old height so headers stay aligned; the image hangs below it so the "g" tail is never cut.
  return <View style={{ height, width, overflow: 'visible' }}>
    <Image source={source} accessibilityLabel="Mahagathe" style={{ position: 'absolute', top: 0, left: 0, height: imageHeight, width }} resizeMode="contain" />
  </View>;
}
