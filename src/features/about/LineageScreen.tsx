import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { Image, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Portrait } from '@/components/ui/Portrait';
import { BackPill, Emblem, Screen, Slot, T } from '@/components/ui/v17';
import { DIVINE_LINE, DIVINE_ORDER, SUCCESSION, VEDIC_PREEMINENCE } from '@/data';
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

/** "The foundation stone of our Divine Order is Rudra." with the name in the title weight. Text is the PDF's, unchanged. */
function Said({ sentence }: { sentence: string }) {
  const { colors } = useTheme();
  const at = sentence.lastIndexOf(' is ');
  const head = at < 0 ? sentence : sentence.slice(0, at + 4);
  const name = at < 0 ? '' : sentence.slice(at + 4);
  return <AppText style={[v17Type.reading, { color: colors.text, marginTop: S.sm }]}>
    {head}<Text style={{ fontFamily: fonts.serifSemibold, color: colors.title }}>{name}</Text>
  </AppText>;
}

/**
 * Mahamuni and Our Lineage: one page (owner decision, 14 Dec 2026). The Paramparā is set as recited text,
 * not a timeline. Content is the delivered "Guru parampara .pdf" (R2-ABT-02); Slots mark what the team still has to write.
 */
export default function LineageScreen() {
  const { colors } = useTheme(); const { width } = useWindowDimensions();
  const c = v17Area.lineageCrop; const k = width / c.ref;
  const present = SUCCESSION.length;
  const sayings = DIVINE_ORDER.filter(item => item.note).map(item => item.note as string);
  return <Screen place="none" edgeToEdgeTop contentStyle={{ paddingBottom: S.actionBottom }}>
    <View style={styles.hero}>
      <Image accessibilityLabel="Portrait of Most Venerable Mahamuni" source={photo} resizeMode="stretch" style={{ position: 'absolute', width: c.width * k, height: c.width * k * PHOTO_ASPECT, left: c.left * k, top: c.top * k }} />
      <LinearGradient pointerEvents="none" colors={['rgba(0,0,0,0)', `rgba(25,15,8,${c.heroScrim})`]} locations={[.5, 1]} style={StyleSheet.absoluteFill} />
      <View style={styles.controls}>
        <BackPill onPhoto />
        <View style={[styles.circle, { backgroundColor: colors.photoPill }]}><Emblem size={Z.heroEmblem} /></View>
      </View>
      <View style={styles.caption}>
        <T variant="meta" color={colors.white}>Seventieth Mahādhibhū of the Rudra Sampradāya</T>
        <T variant="title" color={colors.white}>Most Venerable Mahamuni Sritha Mahagatha</T>
      </View>
    </View>
    <View style={styles.page}>
      <Slot label="a short introduction to Mahamuni, as approved" />

      <T variant="title" style={styles.lineageTitle}>Our Lineage</T>
      <T variant="body" tone="meta" style={{ marginTop: S.sm }}>The Guru Paramparā of the Rudra Sampradāya, as it is recited: from its source to Mahamuni today.</T>
      <Slot label="what a Guru Paramparā is and why it matters" style={{ marginTop: S.row }} />

      <Part title="Our Divine Order">
        <View style={{ marginTop: S.xs }}>{sayings.map(sentence => <Said key={sentence} sentence={sentence} />)}</View>
      </Part>
      <Part title="The Divine Line of Command" source="Daivika abhyaajnaaya">
        <Recitation names={DIVINE_LINE.map(item => `${item.name}, ${item.role.replace(/^The /, 'the ')}`)} />
      </Part>
      <Part title="The Vedic Pre-eminence" source="Vaidika abhyaajnaaya">
        <Recitation names={VEDIC_PREEMINENCE} />
      </Part>
      <Part title="The Line of Succession" source={`Mahadhibhu abhyaajnaaya · ${present} teachers, the first to the present`}>
        <Recitation names={SUCCESSION.slice(0, -1)} marks />
      </Part>

      <View style={[styles.present, { borderTopColor: colors.hairline }]}>
        <Portrait size={v17Area.lineagePortrait} />
        <View style={{ flex: 1, minWidth: 0 }}>
          <T variant="eyebrow" color={colors.mark}>{`${present} · the present Mahādhibhū`}</T>
          <T variant="quoteSmall">{`${SUCCESSION[present - 1]}, Most Venerable Mahamuni Sritha Mahagatha`}</T>
        </View>
      </View>
      <Slot label="what a Mahādhibhū is, and what the Line of Command and the Vedic Pre-eminence mean" style={{ marginTop: S.row }} />

      <Part title="The Order at a glance">
        <View style={[styles.ledger, { borderTopColor: colors.hairline }]}>
          {DIVINE_ORDER.map(item => <View key={item.label} style={[styles.ledgerRow, { borderBottomColor: colors.hairline }]}>
            <T variant="meta" style={{ flexShrink: 1 }}>{item.label}</T>
            <T variant="quoteSmall" color={colors.text} style={{ flexShrink: 1, textAlign: 'right' }}>{item.value}</T>
          </View>)}
        </View>
      </Part>
      <Slot label="one plain line for each term" style={{ marginTop: S.row }} />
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
  ledgerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: S.row, paddingVertical: S.lg + S.xxs, borderBottomWidth: Z.border },
});
