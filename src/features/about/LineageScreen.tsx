import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Image, StyleSheet, View, useWindowDimensions } from 'react-native';

import { Portrait } from '@/components/ui/Portrait';
import { useScreenInsets } from '@/components/ui/useStatusBarInset';
import { BackPill, Card, CardRows, Emblem, Screen, T } from '@/components/ui/v17';
import { DIVINE_LINE, DIVINE_ORDER, PARAMPARA_ANSWERS as A, SUCCESSION, VEDIC_PREEMINENCE } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { colors as base, v17Radii as R, v17Size as Z, v17Space as S, v17Story as Y } from '@/theme/tokens';
import { IdentityTiles } from './story/IdentityTiles';
import { useScrollWatch } from './story/inView';
import { SuccessionExplorer } from './story/SuccessionExplorer';

const photo = require('../../../assets/photos/mahamuni-portrait.jpg');
const PHOTO_ASPECT = 1600 / 900;

/** A titled part of the page. Titles are the approved section names; no subtitles. */
function Part({ title, children }: { title: string; children: ReactNode }) {
  return <View style={styles.part}><T variant="section" style={styles.pad}>{title}</T>{children}</View>;
}
/** The approved text uses "Devarṣi Nārada" where it names him in full; the name keeps that form when the text does. */
const fullName = (name: string, about: string) => about.startsWith(`Devarṣi ${name}`) ? `Devarṣi ${name}` : name;

/**
 * Mahamuni and Our Lineage (redesign, Dec 2026), in the app's own frame: the portrait, the approved account of
 * Venerable Mahamuni, then the Paramparā in its original order, ending where it continues today. Every sentence is from
 * the final handover (17 Dec 2026), word for word and subject to final traditional review. The seventy names come
 * from "Guru parampara .pdf" (R2-ABT-02) via `SUCCESSION`.
 */
export default function LineageScreen() {
  const { colors } = useTheme(); const { width } = useWindowDimensions(); const insets = useScreenInsets();
  const { onScroll, Provider } = useScrollWatch();
  const k = width / Y.hero.ref;
  const present = SUCCESSION.length;
  return <Screen place="none" edgeToEdgeTop contentStyle={{ paddingBottom: S.actionBottom }} scrollProps={{ onScroll }}>
    <Provider>
      <View style={{ height: Y.hero.height * k, overflow: 'hidden' }}>
        <Image accessibilityLabel="Portrait of Venerable Mahamuni" accessibilityIgnoresInvertColors source={photo} resizeMode="stretch"
          style={{ position: 'absolute', width: Y.hero.width * k, height: Y.hero.width * k * PHOTO_ASPECT, left: Y.hero.left * k, top: Y.hero.top * k }} />
        {/* Darkens behind the status bar, then fades the photo into the page so the title can sit below the face. */}
        <LinearGradient pointerEvents="none" colors={[base.portraitScrimTop, `${colors.ground}00`, `${colors.ground}00`, colors.ground]}
          locations={[0, .16, Y.hero.fadeStart, 1]} style={StyleSheet.absoluteFill} />
        <View style={[styles.controls, { marginTop: insets.top + S.xs }]}>
          <BackPill onPhoto />
          <View style={[styles.circle, { backgroundColor: colors.photoPill }]}><Emblem size={Z.heroEmblem} /></View>
        </View>
      </View>

      <View style={styles.pad}>
        <T variant="title" style={styles.name}>Venerable Mahamuni Sritha Mahagatha</T>
        <T variant="lead" style={styles.para}>{A.mahamuni[0]}</T>
        <T variant="body" style={styles.para}>{A.mahamuni[1]}</T>
      </View>

      <Part title="Guru Paramparā">
        <View style={styles.pad}>
          <T variant="quote" style={styles.para}>{A.whatItIs}</T>
          <T variant="body" style={styles.para}>{A.whyItMatters}</T>
        </View>
      </Part>

      <Part title="Our Divine Order">
        <T variant="body" style={[styles.pad, styles.para]}>{A.divineOrder}</T>
        <IdentityTiles items={DIVINE_ORDER} />
      </Part>

      <Part title="The Divine Line of Command">
        <T variant="body" style={[styles.pad, styles.para]}>{A.lineOfCommand}</T>
        <CardRows style={styles.card}>
          {DIVINE_LINE.map(item => <View key={item.name} style={styles.person}>
            <T variant="quoteSmall">{fullName(item.name, item.about)}</T>
            <T variant="meta">{item.role}</T>
            <T variant="body" style={styles.about}>{item.about}</T>
          </View>)}
        </CardRows>
      </Part>

      <Part title="The Vedic Pre-eminence">
        <T variant="body" style={[styles.pad, styles.para]}>{A.vedicPreeminence}</T>
        {/* Five sages honoured together: no numbers, order marks or line between them (final handover, "Presentation"). */}
        <Card style={[styles.card, styles.sages]}>
          <View accessible accessibilityLabel={`The five sages: ${VEDIC_PREEMINENCE.join(', ')}`} style={styles.sageRow}>
            {VEDIC_PREEMINENCE.map(name => <T key={name} variant="quoteSmall" color={colors.text}>{name}</T>)}
          </View>
        </Card>
        <T variant="body" style={[styles.pad, styles.para]}>{A.fiveSages}</T>
      </Part>

      <Part title="The Line of Succession">
        <T variant="body" style={[styles.pad, styles.para]}>{A.succession}</T>
        <SuccessionExplorer names={SUCCESSION} definition={A.mahadhibhu} />
      </Part>

      <View style={[styles.pad, styles.close]}>
        <Portrait size={Y.closePortrait} />
        <T variant="quoteSmall" color={colors.mark} style={styles.closeMark}>{`${present} · ${SUCCESSION[present - 1]}`}</T>
        <T variant="section" style={styles.centre}>Venerable Mahamuni Sritha Mahagatha</T>
        <T variant="body" style={[styles.centre, styles.para]}>{A.today}</T>
        <T variant="quote" color={colors.mark} accessibilityElementsHidden importantForAccessibility="no" style={styles.danda}>॥</T>
      </View>
    </Provider>
  </Screen>;
}
const styles = StyleSheet.create({
  controls: { marginHorizontal: S.header, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  circle: { width: Z.touch, height: Z.touch, borderRadius: R.pill, alignItems: 'center', justifyContent: 'center' },
  pad: { paddingHorizontal: S.gutter + S.xs },
  name: { marginTop: -S.md },
  para: { marginTop: S.row },
  part: { marginTop: S.sectionTop + S.row },
  card: { marginHorizontal: S.gutter, marginTop: S.header },
  person: { padding: S.cardPad },
  about: { marginTop: S.md },
  sages: { paddingVertical: S.gutter - S.xxs },
  sageRow: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: S.gutter + S.xxs, rowGap: S.md },
  close: { marginTop: S.sectionTop * 2, alignItems: 'center' },
  closeMark: { marginTop: S.header },
  centre: { textAlign: 'center', marginTop: S.xs },
  danda: { marginTop: S.gutter - S.xxs },
});
