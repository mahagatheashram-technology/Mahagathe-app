import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { Image, StyleSheet, View, useWindowDimensions } from 'react-native';

import { BackPill, CardRows, Emblem, MoreLink, Screen, SectionTitle, Sheet, Slot, T } from '@/components/ui/v17';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Area, v17Radii as R, v17Size as Z, v17Space as S } from '@/theme/tokens';

const photo = require('../../../assets/photos/mahamuni-portrait.jpg');
const PHOTO_ASPECT = 1600 / 900;

function LineageRow({ number, title, meta }: { number: string; title?: string; meta?: string }) {
  return <View style={styles.row}>
    <View style={styles.lead}><T variant="devanagari">{number}</T></View>
    <View style={{ flex: 1, minWidth: 0 }}>
      {title ? <T variant="item">{title}</T> : <Slot label="name" />}
      {meta ? <T variant="meta">{meta}</T> : <Slot label="years" />}
    </View>
  </View>;
}
/** The teacher and the Paramparā, on a hero photograph. Names stay placeholders until approved. */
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
        <T variant="title" color={colors.white}>Most Venerable Mahamuni</T>
      </View>
    </View>
    <View style={styles.intro}>
      <Slot label="a short introduction to Mahamuni, as approved" />
      <T variant="body" style={{ marginTop: S.lg }}>Every teaching in this app comes from this lineage, handed from teacher to student for seventy generations.</T>
    </View>
    <SectionTitle link="All seventy" onPress={() => setAll(true)}>The Paramparā</SectionTitle>
    <CardRows style={styles.rows}>
      <LineageRow number="70" title="Mahamuni" meta="The present Mahādhibhū" />
      <LineageRow number="69" /><LineageRow number="68" />
      <View style={styles.row}><View style={styles.lead}><T variant="devanagari">1</T></View><View style={{ flex: 1 }}><Slot label="the founding ācārya" /><Slot label="years" /></View></View>
    </CardRows>
    <Sheet visible={all} onClose={() => setAll(false)} title="All seventy"><Slot label="the seventy names and years, as approved" /><MoreLink onPress={() => setAll(false)}>Close</MoreLink></Sheet>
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
});
