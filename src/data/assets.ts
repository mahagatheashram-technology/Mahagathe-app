import type { AppPhotoKey } from './types';

export const brand = {
  emblem: require('@/assets/brand/mahagathe-emblem.png'),
  /** QR for the Play Store listing (play.google.com/store/apps/details?id=org.mahagathe.app), on the guna share card. */
  playStoreQr: require('@/assets/brand/play-store-qr.png'),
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

/** Seva programme covers (generated for the app, Dec 2026; objects and places, no people), keyed by programme id. */
export const sevaCovers: Record<string, number> = {
  bhandara: require('@/assets/covers/seva-bhandara.jpg'),
  prayus: require('@/assets/covers/seva-prayus.jpg'),
  samriddhi: require('@/assets/covers/seva-samriti.jpg'),
  sampanna: require('@/assets/covers/seva-sampanna.jpg'),
  adhyaya: require('@/assets/covers/seva-adhyaya.jpg'),
  samveshti: require('@/assets/covers/seva-samveshti.jpg'),
  ayuri: require('@/assets/covers/seva-aspadam.jpg'),
  ashlesha: require('@/assets/covers/seva-ashlesha.jpg'),
};
