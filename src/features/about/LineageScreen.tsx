import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Image, StyleSheet, View, useWindowDimensions } from 'react-native';

import { BackPill, CardRows, Emblem, MoreLink, Screen, SectionTitle, Sheet, Slot, T } from '@/components/ui/v17';
import { DIVINE_LINE, DIVINE_ORDER, SUCCESSION, VEDIC_PREEMINENCE } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Area, v17Radii as R, v17Size as Z, v17Space as S } from '@/theme/tokens';

const photo = require('../../../assets/photos/mahamuni-portrait.jpg');
const PHOTO_ASPECT = 1600 / 900;

function LineageRow({ number, title, meta }: { number: string; title?: string; meta?: string }) {
  return <View style={styles.row}>
    <View style={styles.lead}><T variant="devanagari">{number}</T></View>
    <View style={{ flex: 1, minWidth: 0 }}>
      {title ? <T variant="item">{title}</T> : <Slot label="name" />}
      {meta ? <T variant="meta">{meta}</T> : null}
    </View>
  </View>;
}
/** The teacher and the Paramparā, on a hero photograph. R2-ABT-02: the Divine Order and all seventy names from the delivered Guru Paramparā. */
export default function LineageScreen() {
  const { colors } = useTheme(); const { width } = useWindowDimensions(); const [all, setAll] = useState(false);
  const c = v17Area.lineageCrop; const k = width / c.ref;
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
    <View style={styles.intro}>
      <Slot label="a short introduction to Mahamuni, as approved" />
    </View>
    <SectionTitle link="All seventy" onPress={() => setAll(true)}>Guru Paramparā</SectionTitle>
    <CardRows style={styles.rows}>
      <LineageRow number="70" title={SUCCESSION[69]} meta="Most Venerable Mahamuni Sritha Mahagatha, the present Mahādhibhū" />
      <LineageRow number="69" title={SUCCESSION[68]} /><LineageRow number="68" title={SUCCESSION[67]} />
      <LineageRow number="1" title={SUCCESSION[0]} meta="First in the line of succession" />
    </CardRows>
    <SectionTitle>Our Divine Order</SectionTitle>
    <CardRows style={styles.rows}>
      {DIVINE_ORDER.map(item => <View key={item.label} style={styles.fact}>
        <T variant="meta">{item.label}</T><T variant="item">{item.value}</T>{item.note ? <T variant="meta">{item.note}</T> : null}
      </View>)}
    </CardRows>
    <SectionTitle>The Divine Line of Command</SectionTitle>
    <CardRows style={styles.rows}>
      {DIVINE_LINE.map(item => <View key={item.name} style={styles.fact}><T variant="item">{item.name}</T><T variant="meta">{item.role}</T></View>)}
    </CardRows>
    <SectionTitle>The Vedic Pre-eminence</SectionTitle>
    <CardRows style={styles.rows}>
      {VEDIC_PREEMINENCE.map(name => <View key={name} style={styles.fact}><T variant="item">{name}</T></View>)}
    </CardRows>
    <Sheet visible={all} onClose={() => setAll(false)} title="The Line of Succession">
      {SUCCESSION.map((name, i) => <View key={`${i}-${name}`} style={styles.listRow}><T variant="meta" style={styles.listNumber}>{i + 1}</T><T variant="body" style={{ flex: 1 }}>{name}{i === SUCCESSION.length - 1 ? ', the present Mahādhibhū' : ''}</T></View>)}
      <MoreLink onPress={() => setAll(false)}>Close</MoreLink>
    </Sheet>
  </Screen>;
}
const styles = StyleSheet.create({
  hero: { height: v17Area.lineageHero, overflow: 'hidden' },
  controls: { marginTop: Z.large + S.xxs, marginHorizontal: S.header, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  circle: { width: Z.touch, height: Z.touch, borderRadius: R.pill, alignItems: 'center', justifyContent: 'center' },
  caption: { position: 'absolute', left: S.gutter + S.xs, right: S.gutter + S.xs, bottom: S.gutter - S.xxs },
  intro: { paddingTop: S.gutter, paddingHorizontal: S.gutter + S.xs },
  rows: { marginHorizontal: S.gutter },
  row: { minHeight: Z.row, paddingVertical: S.row, paddingHorizontal: S.cardPad, flexDirection: 'row', alignItems: 'center', gap: S.cardGap },
  lead: { width: Z.lead, alignItems: 'center', flexShrink: 0 },
  fact: { paddingVertical: S.row, paddingHorizontal: S.cardPad, gap: S.xxs },
  listRow: { flexDirection: 'row', gap: S.row, alignItems: 'baseline' }, listNumber: { width: Z.lead, textAlign: 'right' },
});
