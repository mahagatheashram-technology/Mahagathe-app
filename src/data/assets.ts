import type { AppPhotoKey } from './types';

export const brand = {
  emblem: require('@/assets/brand/mahagathe-emblem.png'),
  wordmark: require('@/assets/brand/mahagathe-logo-wordmark.png'),
};

/** Real Mahagathe program photos (from mahagathe.com), as used in the v3 mocks. */
export const photos: Record<AppPhotoKey, number> = {
  abhyudaya: require('@/assets/photos/abhyudaya-elders.jpg'),
  adhyaya: require('@/assets/photos/adhyaya-children.jpg'),
  ayuri: require('@/assets/photos/ayuri-elders.jpg'),
  bhandara: require('@/assets/photos/bhandara-food.jpg'),
  samriddhi: require('@/assets/photos/samriddhi-sewing.jpg'),
  // From the programme pages and gallery on mahagathe.org (Dec 2026).
  yuva: require('@/assets/photos/yuva-chetana.jpg'),
  bala: require('@/assets/photos/bala-chetana.jpg'),
  dhyanodaya: require('@/assets/photos/dhyanodaya.jpg'),
  gathering: require('@/assets/photos/sangha-gathering.jpg'),
};

/** Series cover illustrations (generated for the app, Dec 2026; symbols and landscapes only). Keyed by series id. */
export const seriesCovers: Record<string, number> = {
  mahabharata: require('@/assets/covers/mahabharata.jpg'),
  ramayana: require('@/assets/covers/ramayana.jpg'),
  pashupata: require('@/assets/covers/pashupata.jpg'),
  iks: require('@/assets/covers/iks.jpg'),
};
