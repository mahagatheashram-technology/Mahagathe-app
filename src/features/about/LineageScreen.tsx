import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Image, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Portrait } from '@/components/ui/Portrait';
import { BackPill, Emblem, Screen, T } from '@/components/ui/v17';
import { DIVINE_LINE, DIVINE_ORDER, PARAMPARA_ANSWERS as A, SUCCESSION, VEDIC_PREEMINENCE } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Area, v17Radii as R, v17Size as Z, v17Space as S, v17Type } from '@/theme/tokens';

const photo = require('../../../assets/photos/mahamuni-portrait.jpg');
const PHOTO_ASPECT = 1600 / 900;
const NBSP = ' ';
/** Names never break inside; the danda stays with the name before it. */
const keep = (name: string) => name.replace(/ /g, NBSP);

/**
 * Names set as they are recited: one after another, separated by the danda (।) and closed with ॥.
 * `marks` puts a small number before the first name and every tenth, so a reader can keep their place.
 */
function Recitation({ names, marks = false }: { names: string[]; marks?: boolean }) {
  const { colors } = useTheme();
  const mark = (n: number) => marks && (n === 1 || n % 10 === 0);
  return <AppText style={[v17Type.reading, { color: colors.text, marginTop: S.row }]} accessibilityLabel={names.join(', ')}>
    {names.map((name, i) => <Text key={`${i}-${name}`}>
      {mark(i + 1) ? <Text style={[styles.number, { color: colors.mark }]}>{`${i + 1}${NBSP}`}</Text> : null}
      {keep(name)}
      <Text style={{ color: colors.mark }}>{i === names.length - 1 ? `${NBSP}॥` : `${NBSP}। `}</Text>
    </Text>)}
  </AppText>;
}

function Part({ title, source, children }: { title: string; source?: string; children: ReactNode }) {
  return <View style={styles.part}>
    <T variant="section">{title}</T>
    {source ? <T variant="meta" tone="meta">{source}</T> : null}
    {children}
  </View>;
}

/** An approved answer with the term it names in the title weight. The text itself is never changed. */
function Meaning({ text, name }: { text: string; name: string }) {
  const { colors } = useTheme();
  const at = text.indexOf(name, text.indexOf('. ') + 1);
  return <T variant="body" style={styles.meaning}>
    {at < 0 ? text : <>{text.slice(0, at)}<Text style={{ fontFamily: fonts.uiSemibold, color: colors.title }}>{name}</Text>{text.slice(at + name.length)}</>}
  </T>;
}

/**
 * Mahamuni and Our Lineage: one page (owner decision, 14 Dec 2026). The Paramparā is set as recited text,
 * not a timeline. Names come from "Guru parampara .pdf" (R2-ABT-02) and the explanations are the 21 answers of the final
 * handover (17 Dec 2026), word for word and subject to final traditional review. The four groups keep the original order.
 */
export default function LineageScreen() {
  const { colors } = useTheme(); const { width } = useWindowDimensions();
  const c = v17Area.lineageCrop; const k = width / c.ref;
  const present = SUCCESSION.length;
  return <Screen place="none" edgeToEdgeTop contentStyle={{ paddingBottom: S.actionBottom }}>
    <View style={styles.hero}>
      <Image accessibilityLabel="Portrait of Venerable Mahamuni" source={photo} resizeMode="stretch" style={{ position: 'absolute', width: c.width * k, height: c.width * k * PHOTO_ASPECT, left: c.left * k, top: c.top * k }} />
      <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0)', `rgba(25,15,8,${c.heroScrim})`]} locations={[.5, 1]} style={StyleSheet.absoluteFill} />
      <View style={styles.controls}>
        <BackPill onPhoto />
        <View style={[styles.circle, { backgroundColor: colors.photoPill }]}><Emblem size={Z.heroEmblem} /></View>
      </View>
      <View style={styles.caption}>
        <T variant="meta" color={colors.white}>Seventieth Mahādhibhū of the Rudra Sampradāya</T>
        <T variant="title" color={colors.white}>Venerable Mahamuni Sritha Mahagatha</T>
      </View>
    </View>
    <View style={styles.page}>
      {A.mahamuni.map(text => <T key={text} variant="body" style={styles.para}>{text}</T>)}

      <T variant="title" style={styles.lineageTitle}>Our Lineage</T>
      <T variant="lead" style={styles.para}>{A.whatItIs}</T>
      <T variant="body" style={styles.para}>{A.whyItMatters}</T>

      <Part title="Our Divine Order">
        <T variant="body" style={styles.para}>{A.divineOrder}</T>
        <View style={[styles.ledger, { borderTopColor: colors.hairline }]}>
          {DIVINE_ORDER.map(item => <View key={item.label} style={[styles.ledgerRow, { borderBottomColor: colors.hairline }]}>
            <T variant="quoteSmall">{item.label}</T>
            <Meaning text={item.meaning} name={item.value} />
          </View>)}
        </View>
      </Part>
      <Part title="The Divine Line of Command" source="Daivika Abhyājñāya">
        <T variant="body" style={styles.para}>{A.lineOfCommand}</T>
        {DIVINE_LINE.map(item => <View key={item.name} style={styles.named}>
          <T variant="quoteSmall">{`${item.name}, ${item.role.replace(/^The /, 'the ')}`}</T>
          <T variant="body" style={styles.meaning}>{item.about}</T>
        </View>)}
      </Part>
      <Part title="The Vedic Pre-eminence" source="Vaidika Abhyājñāya">
        <T variant="body" style={styles.para}>{A.vedicPreeminence}</T>
        {/* Five sages honoured together: no numbers, order marks or line between them (final handover, "Presentation"). */}
        <View style={[styles.sages, { backgroundColor: colors.card, borderColor: colors.hairline }]} accessible accessibilityLabel={`The five sages: ${VEDIC_PREEMINENCE.join(', ')}`}>
          {VEDIC_PREEMINENCE.map(name => <T key={name} variant="quoteSmall">{name}</T>)}
        </View>
        <T variant="body" style={styles.para}>{A.fiveSages}</T>
      </Part>
      <Part title="The Line of Succession" source="Mahādhibhū Abhyājñāya">
        <T variant="body" style={styles.para}>{A.succession}</T>
        <T variant="body" style={styles.para}>{A.mahadhibhu}</T>
        <Recitation names={SUCCESSION.slice(0, -1)} marks />
      </Part>

      <View style={[styles.present, { borderTopColor: colors.hairline }]}>
        <Portrait size={v17Area.lineagePortrait} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <T variant="eyebrow" color={colors.mark}>{`${present} · the present Mahādhibhū`}</T>
          <T variant="quoteSmall">{`${SUCCESSION[present - 1]}, Venerable Mahamuni Sritha Mahagatha`}</T>
        </View>
      </View>
      <T variant="body" style={styles.closing}>{A.today}</T>
    </View>
  </Screen>;
}
const styles = StyleSheet.create({
  hero: { height: v17Area.lineageHero, overflow: 'hidden' },
  controls: { marginTop: Z.large + S.xxs, marginHorizontal: S.header, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  circle: { width: Z.touch, height: Z.touch, borderRadius: R.pill, alignItems: 'center', justifyContent: 'center' },
  caption: { position: 'absolute', left: S.gutter + S.xs, right: S.gutter + S.xs, bottom: S.gutter - S.xxs },
  page: { paddingTop: S.gutter, paddingHorizontal: S.gutter + S.xs, alignItems: 'stretch' },
  lineageTitle: { marginTop: S.sectionTop + S.md },
  part: { marginTop: S.sectionTop + S.xs },
  number: { fontFamily: fonts.ui, fontSize: Z.smallText - 3 },
  present: { marginTop: S.gutter, paddingTop: S.header, borderTopWidth: Z.border, flexDirection: 'row', alignItems: 'center', gap: S.input },
  ledger: { marginTop: S.row, borderTopWidth: Z.border },
  ledgerRow: { gap: S.xxs, paddingVertical: S.lg + S.xxs, borderBottomWidth: Z.border },
  meaning: { marginTop: S.xxs }, para: { marginTop: S.row }, named: { marginTop: S.gutter }, closing: { marginTop: S.gutter },
  sages: { marginTop: S.row, padding: S.cardPad, borderRadius: R.card, borderWidth: Z.border, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: S.gutter, rowGap: S.sm },
});
