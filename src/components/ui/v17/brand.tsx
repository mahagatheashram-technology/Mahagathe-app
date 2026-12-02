import { Image } from 'react-native';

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
  return <Image source={source} accessibilityLabel="Mahagathe" style={{ height, width: height * Z.wordmarkAspect }} resizeMode="contain" />;
}
