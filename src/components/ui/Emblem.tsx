import { Image } from 'react-native';

import { brand } from '@/data/assets';

const ASPECT = 547 / 800;

/** The Mahagathe emblem (trishula + banner), sized by width like the mocks (`width: Npx; height: auto`). */
export function Emblem({ width }: { width: number }) {
  return <Image source={brand.emblem} resizeMode="contain" style={{ width, aspectRatio: ASPECT }} accessibilityLabel="" />;
}
