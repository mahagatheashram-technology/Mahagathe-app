/**
 * Mahagathe design tokens — v14 palette plus preserved historical exports.
 * Never hard-code a hex in a screen; add it here first.
 */
export const colors = {
  // v14: four places, natural dyes and content review. Legacy values below stay compatible.
  v14SwitchOff: '#C9BFB5',
  limewash: '#FBFAF7', indigo: '#1F2347', indigo2: '#2B3160', lamp: '#F2B544',
  lampFlame: '#FFF3D6', hallTrack: 'rgba(185,188,217,.25)',
  hallRule: 'rgba(185,188,217,.18)', hallReminderLine: 'rgba(185,188,217,.2)', hallNodeLine: 'rgba(185,188,217,.5)',
  onDark2: '#B9BCD9', leaf: '#E7D3A8', leafEdge: '#C9AE78', darkLeaf: '#5B4628',
  v14Ink: '#2A1E14', laterite: '#9C3D22', lateriteSoft: '#F3E2D9', text2: '#6A5B50', line: '#E6E0D6',
  seriesMahabharata: '#9C3D22', seriesRamayana: '#4C6639', seriesPashupata: '#5E5A57', seriesIks: '#9A6B12',
  sattva: '#FFFDF6', sattvaEdge: '#C9AE78', rajas: '#B5341F', tamas: '#2A1E14',
  reviewText: '#7A5200', reviewBackground: '#FFF4D6', reviewDarkBackground: 'rgba(242,181,68,.10)',
  v14TabInactive: '#75685E', wisdomTab: '#8A6A2E', lateriteShadow: '#501A0A',
  leafRule: 'rgba(120,90,40,.07)', segmentOff: 'rgba(42,30,20,.18)',
  pillLight: 'rgba(42,30,20,.06)', pillDark: 'rgba(255,255,255,.1)',
  /** Back pill over a photograph (Lineage header). */
  pillOnPhoto: 'rgba(0,0,0,.28)',
  darkLine: 'rgba(255,255,255,.1)', photoStripe: 'rgba(255,255,255,.06)', photoText: '#F6DCCF',
  cord: 'rgba(255,236,200,.55)', knot: '#EBD9B4', motif: 'rgba(255,255,255,.85)', motifDot: '#E0463A',
  portraitScrimTop: 'rgba(0,0,0,.28)', portraitScrimBottom: 'rgba(20,10,4,.78)',
  /** v14 Welcome/Home additions: lamp halo behind the emblem, band under a leaf, share-card backdrop. */
  lampGlow: 'rgba(242,181,68,.18)', leafInset: 'rgba(255,253,246,.35)', shareBackdrop: '#2B2622',

  /** Brand colour (mahagathe.com). Logo moments and the Mandala ring only; too bright for text. */
  brandRed: '#F60000',
  /** Buttons, links, active tab, icons, progress. White text on it is 6.3:1. */
  actionRed: '#C20000',
  /** Feature gradient stops: one lead block per browsing screen. */
  featureTop: '#CC0000',
  featureBottom: '#9A0A0A',
  /** Dark circle behind the guru photo placeholder on red. */
  featureDeep: '#A30000',
  /** Labels on the red feature block. */
  onFeatureMuted: '#FFE0C2',

  label: '#6A4710',
  tabInactive: '#5E5045',
  headerTop: '#F7EDE1',
  textSecondary: '#6B5A4B',
  divider: '#EADFD2',
  cardBorder: '#EFE5D9',
  iconSand: '#F5EDE3',
  chevron: '#8F7E70',
  mandalaPending: '#9C8A7C',
  ornament: '#B98A2E',
  outline: '#D9CBBB',
  /** Disabled primary button (Give before an amount is chosen). */
  disabled: '#E6DACB',
  disabledText: '#5E5045',
  cream: '#FFFBF5',
  sand: '#F0E8DE',
  white: '#FFFFFF',
  /** Light inset tile inside white cards (Mandala row, Paramparā icon tile). */
  tile: '#F8F4EE',
  border: '#E9DFD3',
  /** Stronger outline: Pathway chips, timeline dots (Sangha, Paramparā). */
  borderStrong: '#D6C3AE',
  /** Hairline divider on the red feature block. */
  onFeatureDivider: 'rgba(255,255,255,0.25)',
  /** Ghost button border on the red feature block. */
  onFeatureBorder: 'rgba(255,255,255,0.7)',
  /** Icon-button outline on the red feature block (Home bell). */
  onFeatureOutline: 'rgba(255,255,255,0.35)',
  /** Language pill outline on Welcome. */
  onFeaturePillBorder: 'rgba(255,255,255,0.45)',
  /** Loading skeleton blocks: on the red feature block / on cream. */
  skeletonOnFeature: 'rgba(255,255,255,0.18)',
  skeleton: 'rgba(76,21,21,0.08)',
  /** Neutral drop shadow (Welcome emblem disc). */
  shadowNeutral: '#000000',

  ink: '#2A1F1A',
  muted: '#6E5F50',
  /** "Small step" accent. */
  earth: '#8A5236',

  /** Season covers (content, not surfaces). */
  maroon: '#4C1515',
  gold: '#D69E2E',
  coverText: '#FFF0E3',
  /** Sub-label on season covers ("Ādi", "Coming"). */
  coverSub: '#F1DDC8',
  /** Upcoming-season cover backgrounds (Sabhā, Āraṇyaka, Virāṭa, Udyoga). */
  coverPlum: '#44233B',
  coverMoss: '#2F3A26',
  coverBrown: '#5B3A1E',
  coverRose: '#7E4555',
  /** Gold hairline on covers: 70% on the lead cover, 45% on the small ones. */
  coverGoldLine: 'rgba(214, 158, 46, 0.7)',
  coverGoldLineSoft: 'rgba(214, 158, 46, 0.45)',
  /** Gold hairline on the Home continue-reading cover (60%, per HomeV3). */
  coverGoldLineMid: 'rgba(214, 158, 46, 0.6)',
  /** Dim scrim behind bottom sheets. */
  scrim: 'rgba(42, 31, 26, 0.45)',

  /** Practice player (dark, calm). */
  playerTop: '#3A1A16',
  playerBottom: '#1C0D0A',
  playerOrnament: '#FFC9B0',
  playerMuted: '#FFD9C7',
  playerBody: '#FFE9DF',

  shadow: '#4C1515',

  /** Switch track when off (Profile notifications). */
  switchOff: '#A8968A',
  /** Translucent white tile on the red feature block (Mandala stats). */
  onFeatureTile: 'rgba(255, 255, 255, 0.12)',
  /** Player surfaces: info card, scrubber track, the two rings around the drop. */
  playerCard: 'rgba(255, 255, 255, 0.07)',
  playerTrack: 'rgba(255, 255, 255, 0.28)',
  playerRingOuter: 'rgba(255, 201, 176, 0.35)',
  playerRingInner: 'rgba(255, 201, 176, 0.55)',
} as const;

export const gradients = {
  feature: [colors.featureTop, colors.featureBottom] as const,
  player: [colors.playerTop, colors.playerBottom] as const,
};

/**
 * Custom fonts must be selected by family (fontWeight does not pick a face on Android).
 * Eczar = display, teachings and Devanagari; Mukta = interface.
 */
export const fonts = {
  serif: 'Eczar_400Regular', serifItalic: 'Eczar_400Regular', serifMedium: 'Eczar_500Medium', serifSemibold: 'Eczar_600SemiBold',
  sans: 'Mukta_400Regular', sansMedium: 'Mukta_500Medium', sansSemibold: 'Mukta_600SemiBold',
  devaRegular: 'Eczar_400Regular', deva: 'Eczar_500Medium', devaSemibold: 'Eczar_600SemiBold',
  display: 'Eczar_400Regular', displayMedium: 'Eczar_500Medium', displaySemibold: 'Eczar_600SemiBold', displayBold: 'Eczar_700Bold',
  ui: 'Mukta_400Regular', uiMedium: 'Mukta_500Medium', uiSemibold: 'Mukta_600SemiBold', uiBold: 'Mukta_700Bold',
} as const;

export const radii = {
  leaf: 16, photo: 12, button: 14, v14Card: 20,
  sm: 8,
  md: 12,
  lg: 14,
  xl: 16,
  xxl: 20,
  card: 22,
  sheet: 24,
  pill: 999,
} as const;

export const space = {
  gutter: 20,
  gutterWide: 24,
} as const;

/** Minimum touch target (WCAG 2.2 / PRD accessibility). */
export const minTouch = 44;

export const shadows = {
  card: {
    shadowColor: colors.shadow,
    shadowOpacity: 0.06,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  playButton: {
    shadowColor: colors.actionRed,
    shadowOpacity: 0.3,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 6 },
    elevation: 5,
  },
} as const;

/** v12 white card, including its quiet border and shadow. */
export const cardStyle = {
  backgroundColor: colors.white,
  borderRadius: 24,
  borderWidth: 1,
  borderColor: colors.cardBorder,
  ...shadows.card,
} as const;

/** v14 scale; line heights are absolute React Native points. */
export const typeScale = { small: 13, label: 15, medium: 17, section: 21, heading: 26, title: 33, display: 41 } as const;
export const typography = {
  body: { fontFamily: fonts.ui, fontSize: 16, lineHeight: 24.8 },
  reading: { fontFamily: fonts.display, fontSize: 18.5, lineHeight: 31.82 },
} as const;
export const placeColors = { today: colors.limewash, hall: colors.indigo, library: colors.leaf, village: colors.laterite } as const;

/** Canonical v14 names; historical `colors.ink`/`tabInactive` remain untouched above. */
export const v14Colors = { ...colors, ink: colors.v14Ink, tabInactive: colors.v14TabInactive } as const;
export const v14Radii = { leaf: 16, photo: 12, button: 14, card: 20 } as const;

/** v17 foundation. Historical exports above remain unchanged for v14 routes. */
export type ThemeMode = 'light' | 'dark';
export type Appearance = 'system' | ThemeMode;
export type Place = 'home' | 'practice' | 'wisdom' | 'sangha' | 'none';
export const v17Light = {
  ground: '#FBFAF7', card: '#FFFFFF', hairline: '#E8E2D8', title: '#4C1515',
  text: '#2A1E14', meta: '#6A5E54', faint: '#978B80', fill: '#F1ECE4',
  optionBorder: '#D9D0C4', selFill: '#2A1E14', selText: '#FFFFFF',
  /** Selected option/chip: light = solid ink fill; dark = soft red wash with a 2 pt red border. */
  selBorder: '#2A1E14', selBorderWidth: 1.5,
  actionRed: '#C20000', redText: '#C20000', lampRed: '#F60000', terracotta: '#9C3D22',
  /** Devanagari marks (आदि) and other small lettered marks. */
  mark: '#9C3D22',
  disabled: '#E2D9CF', toggleOff: '#CFC6BA', toggleOn: '#2A1E14', skeleton: '#EFEAE2',
  /** Profile avatar disc and the initial on it. */
  avatarBg: '#4C1515', avatarFg: '#FFFFFF',
  /** The main action on the feature card looks the same in both modes: light fill, red ink (cream on maroon is 5.3:1). */
  featureButton: '#FFFFFF', featureButtonInk: '#C20000',
  featureTop: '#CC0000', featureBottom: '#9A0A0A', onFeature: '#FFFFFF',
  onFeatureMeta: '#FFE0C2', onAccent: '#FFFFFF', white: '#FFFFFF',
  scrim: 'rgba(20,12,8,.45)', photoPill: 'rgba(255,253,246,.94)', photoInk: '#2A1E14',
  transparent: 'transparent', shadow: '#000000',
};
export type V17Palette = typeof v17Light;
export const v17Dark: V17Palette = {
  // v18 direction 6: true black, neutral grey cards, white text; place colour lives only in small accents.
  ...v17Light, ground: '#000000', card: '#1C1C1E', hairline: '#2C2C2E',
  title: '#FFFFFF', text: '#F2F2F2', meta: '#A1A1A6', faint: '#6C6C70',
  fill: '#2C2C2E', optionBorder: '#3A3A3C',
  selFill: 'rgba(255,122,107,.12)', selText: '#F2F2F2', selBorder: '#FF7A6B', selBorderWidth: 2,
  actionRed: '#D21A12', redText: '#FF7A6B', terracotta: '#E39A7E', mark: '#E2C08C', disabled: '#2C2C2E',
  toggleOff: '#3A3A3C', toggleOn: '#E0352B', skeleton: '#1C1C1E', onAccent: '#000000',
  avatarBg: '#4A2A24', avatarFg: '#FFD9CF',
  featureTop: '#4C1515', featureBottom: '#3A1010', featureButton: '#F1E8DA', featureButtonInk: '#C20000',
};
export const v17Colors = { light: v17Light, dark: v17Dark };
/**
 * "Each place tints its room, strongest at the top, and the frame never changes."
 * `room` is the ground a place paints under its halo in light (cards stay white). Dark mode is true black everywhere;
 * there a place shows only through its accent (lamps, step dot, icons, Devanagari marks, links). `none` pages keep the base palette.
 */
export const v17Places = {
  home: { rgb: '232,40,40', a: .13, a2: .05, accent: { light: '#C20000', dark: '#FF8A7A' }, soft: { light: '#F6DCD8', dark: '#3A1F1B' },
    room: { light: { ground: '#FBF7F5' } } },
  practice: { rgb: '52,82,226', a: .30, a2: .12, accent: { light: '#28348A', dark: '#A3AEF7' }, soft: { light: '#DFE3F5', dark: '#232946' },
    room: { light: { ground: '#F7F7FB' } } },
  wisdom: { rgb: '232,158,36', a: .32, a2: .12, accent: { light: '#A4500C', dark: '#F59E42' }, soft: { light: '#F7E4CC', dark: '#3A2410' },
    room: { light: { ground: '#FBF8F1' } } },
  sangha: { rgb: '64,140,64', a: .24, a2: .09, accent: { light: '#2F6A33', dark: '#93CC92' }, soft: { light: '#DEEBDA', dark: '#1E3020' },
    room: { light: { ground: '#F6F8F4' } } },
  none: { rgb: '0,0,0', a: 0, a2: 0, accent: { light: '#2A1E14', dark: '#F1E8DA' }, soft: { light: '#EFEAE2', dark: '#2C2C2E' }, room: null },
} as const;
export const v17Hall = {
  gradient: ['#34408C', '#2B3160', '#1F2347'] as const,
  text: '#FFFFFF', title: '#FFFFFF', meta: '#C9CCE6', faint: '#9AA0C8',
  ground: '#1F2347', card: 'rgba(255,255,255,.08)', hairline: 'rgba(255,255,255,.14)',
  fill: 'rgba(255,255,255,.1)', lamp: '#FF5A4A', track: 'rgba(255,255,255,.2)',
  /** Buttons on the indigo hall stay white with red ink in both modes. */
  featureButton: '#FFFFFF', featureButtonInk: '#C20000',
};
export const v17Type = {
  display: { fontFamily: fonts.serifSemibold, fontSize: 34, lineHeight: 34 * 1.15 },
  title: { fontFamily: fonts.serifSemibold, fontSize: 28, lineHeight: 28 * 1.2 },
  section: { fontFamily: fonts.serifSemibold, fontSize: 22, lineHeight: 22 * 1.25 },
  quote: { fontFamily: fonts.serifMedium, fontSize: 22, lineHeight: 22 * 1.4 },
  lead: { fontFamily: fonts.ui, fontSize: 18, lineHeight: 18 * 1.55 },
  body: { fontFamily: fonts.ui, fontSize: 16, lineHeight: 16 * 1.55 },
  item: { fontFamily: fonts.uiSemibold, fontSize: 16, lineHeight: 16 * 1.35 },
  meta: { fontFamily: fonts.ui, fontSize: 14, lineHeight: 14 * 1.45 },
  caption: { fontFamily: fonts.ui, fontSize: 12.5, lineHeight: 12.5 * 1.4 },
  /** Sentence case, never all caps. Colour is `meta`. */
  eyebrow: { fontFamily: fonts.uiSemibold, fontSize: 14, lineHeight: 14 * 1.45 },
  quoteSmall: { fontFamily: fonts.serifMedium, fontSize: 18, lineHeight: 18 * 1.4 },
  reading: { fontFamily: fonts.serif, fontSize: 18, lineHeight: 18 * 1.72 },
  devanagari: { fontFamily: fonts.serif, fontSize: 20, lineHeight: 20 },
} as const;
export const v17Space = { gutter: 20, cardGap: 12, sectionTop: 28, cardPad: 16, actionTop: 20, actionBottom: 34, actionGap: 10,
  xxs: 2, xs: 4, sm: 6, md: 8, lg: 10, row: 12, input: 14, header: 16, sheetTop: 10, grabberBottom: 18, slot: 7, stepper: 16 } as const;
export const v17Radii = { control: 12, card: 20, sheet: 22, pill: 999, skeleton: 8, time: 10, grabber: 3, slot: 6 } as const;
export const v17Size = {
  emblemAspect: 136 / 200, wordmarkAspect: 800 / 165,
  /** The wordmark image includes the "g" tail; it is this much taller than the layout box (cap top to the old crop line), and hangs below it. */
  wordmarkTail: 127 / 108,
  touch: 44, large: 52, row: 60, lead: 34, icon: 22, smallIcon: 18, buttonIcon: 18, headerIcon: 20,
  tabIcon: 23, tabBar: 80, tabBottom: 18, tabTop: 10, statusScrollAt: 4, statusFade: 160, imageRatio: 16 / 9, imageWide: 2.2, imageIcon: 40, imageEdgeAlpha: '73', markMinScale: .7, markBleed: 6, tabContent: 49, tabInsetTrim: 8, tabPadMin: 12, emblem: 34, tabEmblem: 40, heroEmblem: 30, wordmark: 17,
  avatar: 36, toggleWidth: 52, toggleHeight: 32, toggleThumb: 26, toggleInset: 3, dateWidth: 56,
  dateNumber: 24, stepperText: 24, stepperLineHeight: 24 * 1.55, tick: 28, badge: 64, hero: 220, grabberWidth: 40, grabberHeight: 5,
  multiline: 80, border: 1, controlBorder: 1.5, focusBorder: 2, lampRing: 192,
  halo: { rx: 560, ry: 430, top: -90, aDark: .85, a2Dark: .70, middle: .45, end: .75 },
  hall: { rx: 520, ry: 520, cy: .4, middle: .45 },
  lamp: { total: 40, inset: 6, insetRatio: .04, minDot: 2.4, divisor: 46, offScale: .75, offOpacity: .45, glowScale: 3.4, glowOpacity: .18, litGlowScale: 1.9, litGlowOpacity: .16, freshScale: 1.5, countRatio: .26 },
  feature: { start: { x: 0, y: 0 }, end: { x: .342, y: .94 } },
  smallText: 15, slotText: 16 * .82, slotLineHeight: 16 * .82 * 1.5, sheetMaxHeight: '88%' as const, mutedOpacity: .4, pressedOpacity: .75,
  galleryHalo: 150, galleryHall: 360, segmentGap: 3, segmentHeight: 4,
  player: { glow: 180, lamp: 64, button: 80, buttonFirst: 88, bar: 4, skip: 36, afterRing: 240, mandalaRing: 260, checkBox: 28, lockDot: 28, lockIcon: 14, alertIcon: 48, glowAlpha: .24, glowEnd: .7 },
} as const;

/** Sangha, events, programmes and Give (v17 area D): sizes the mocks use that the shared scale has no name for. */
export const v17Sangha = {
  cardPhoto: 104, thumb: 64, thumbWidth: 84, map: 120, mapGrid: 22, childAge: 120, copyGutter: space.gutterWide, hallBadge: 40,
  mark: { fontFamily: fonts.serif, fontSize: 40, lineHeight: 40 },
  markHero: { fontFamily: fonts.serif, fontSize: 34, lineHeight: 34 },
  gridLine: .5, gridAlpha: .6,
} as const;

/** v17 Wisdom, reading and Gunometer. Strand colours; the share image always uses `light`. */
export const v17Guna = {
  light: { sattva: '#FFFDF6', rajas: '#B5341F', tamas: '#2A1E14', edge: '#C9AE78' },
  dark: { sattva: '#FFFDF6', rajas: '#E8664F', tamas: '#8E806F', edge: '#3A3027' },
} as const;
/** Guna names as text. Sattva's strand is near-white, so its name needs a readable gold on light grounds. */
export const v17GunaText = {
  light: { sattva: '#8A6619', rajas: '#B5341F', tamas: '#2A1E14' },
  dark: { sattva: '#F3E7C6', rajas: '#E8664F', tamas: '#B3A592' },
} as const;
export const v17Wisdom = {
  devanagariSeries: 28, devanagariHero: 44, devanagariGuna: 30, devanagariGunaHero: 48, devanagariShare: 30,
  gunaDisplay: 48, gunaShareDisplay: 52, devanagariRowSearch: 20,
  topicTileWidth: 128, topicTileHeight: 80, videoWidth: 248, videoTitleHeight: 64, reelWidth: 132, reelHeight: 235,
  ropeHeight: 64, ropeShareHeight: 72, ropeShareWidth: 286, ropeAmplitude: .26, ropeLambda: 2.5, ropeOutline: 3, ropeStep: 3, ropeInset: 12, ropeMinStroke: 4, ropeStrokePerPercent: .34,
  shareWidth: 330, shareHeight: 587, shareQr: 56, sharePadTop: 28, sharePadSide: 26, sharePadBottom: 22, shareHaloW: 420, shareHaloH: 300, shareHaloTop: -60,
  shareCaptureWidth: 1080, shareCaptureHeight: 1920, qr: 56,
  progressGap: 3, progressHeight: 4, progressRadius: 2,
  readingSizes: { small: 16, default: 18, large: 21 },
  textPad: 24, readingLine: 1.72, quoteRow: 18, bullet: 20, shareMinHeight: 44,
} as const;
/** Area A (first open, sign-in, Home, share, About, Lineage): sizes that belong to one screen family. */
/** Third-party marks keep their owners' colours (Google brand guidelines); never use these elsewhere. */
export const v17ThirdParty = { googleBlue: '#4285F4', googleGreen: '#34A853', googleYellow: '#FBBC05', googleRed: '#EA4335', markSize: 20 } as const;
export const v17Area = {
  dimOpacity: .5, riddleTimeout: 6000, welcomeRing: 260, welcomeEmblem: 150, welcomeWordmark: 34, welcomeLead: 310, aboutEmblem: 64,
  codeBox: 56, codeText: 24, mergeRadio: 26, homeRing: 84, loadingFeature: 180, loadingMeta: 12, loadingQuote: 22, loadingTitle: 24,
  avatarPhoto: 40, markBadge: 28, cursor: 2, lineageHero: 340, lineagePortrait: 56, lineageCrop: { ref: 390, width: 442, left: -26, top: -60, heroScrim: .78 },
  share: { width: 330, height: 587, padTop: 28, padX: 26, padBottom: 22, answer: 48, option: 44, qr: 56, qrCells: 21, linkIcon: 16,
    ask: 18, eyebrowTop: 22, haloRx: 420, haloRy: 300, haloTop: -60, haloAlpha: .14, haloEnd: .7, backdrop: '#2B2622', capture: { width: 1080, height: 1920 } },
} as const;

/** Our Lineage and About Mahagathe (Dec 2026 redesign): the sizes those two pages use that the shared scale has no name for. */
export const v17Story = {
  /** Portrait hero on Our Lineage, laid out for a 390 pt wide screen and scaled to the device width. */
  hero: { ref: 390, height: 470, width: 430, left: -20, top: -40, fadeStart: .68 },
  /** The seventy lamps of the Line of Succession. */
  lamp: { size: 5, selected: 10, ring: 2, ringGap: 3, groupGap: 6, track: 44, glow: 6, lightMs: 1200 },
  tileMin: 76, closePortrait: 112, lineageCard: 190, /** The card photo is shifted up by this share of its width, so the face sits in the frame. */ lineageCardTop: -.31,
  impactNumber: { fontFamily: fonts.serifSemibold, fontSize: 40, lineHeight: 46 },
  impactLabelMin: 150, countMs: 900, countStep: 32, chipsBleed: 16,
} as const;
