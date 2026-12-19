import { useRouter } from 'expo-router';
import { Fragment, type ReactNode } from 'react';
import { Image, Linking, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Button, CardRows, DetailHeader, MoreLink, Screen, T } from '@/components/ui/v17';
import { FAQ, photos } from '@/data';
import { openWhatsAppGroup } from '@/features/sangha/whatsappGroup';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Radii as R, v17Size as Z, v17Space as S, v17Story as Y } from '@/theme/tokens';
import { AccordionRow } from './story/Accordion';
import { CountUp } from './story/CountUp';
import { useScrollWatch } from './story/inView';
import { press } from './story/motion';

/**
 * About Mahagathe (redesign, Dec 2026). Each part answers a first visitor's question, in this order: who we are, what the
 * name means, the vision, the impact, the lineage, the values, questions, volunteering, and how to reach us.
 * ABT-01 – ABT-04: the website, social links, WhatsApp, email and address are the ones published on mahagathe.org
 * (Dec 2026). The phone number is the WhatsApp number. There is no LinkedIn page.
 */
const LINKS = {
  website: 'https://mahagathe.org',
  youtube: 'https://www.youtube.com/@Mahagathe',
  instagram: 'https://www.instagram.com/mahagathe',
  facebook: 'https://www.facebook.com/voiceofmahagathe/',
  // wa.me opens a chat with this number in WhatsApp, with the greeting typed in.
  whatsapp: 'https://wa.me/916364066004?text=Namaste%2C%20I%20would%20like%20to%20know%20more%20about%20volunteering.',
  phone: 'tel:+916364066004',
  email: 'mailto:contact@mahagathe.org',
  // The App Store asks for the privacy policy inside the app.
  privacy: 'https://mahagathe.org/privacy-policy/',
  terms: 'https://mahagathe.org/terms-and-conditions-of-use/',
};
const open = (url: string) => () => { void Linking.openURL(url); };
const portrait = require('../../../assets/photos/mahamuni-portrait.jpg');
const PHOTO_ASPECT = 1600 / 900;

/** "What is Mahagathe?" is answered in its own part, so Questions does not repeat it. */
const MEANING = FAQ.find(item => item.q === 'What is Mahagathe?');
const QUESTIONS = FAQ.filter(item => item !== MEANING);
/** Words in the approved answer set in the mark colour. The text itself is unchanged. */
const KEY_WORDS = ['The Great Path', 'Moksha', 'Purusha', 'Prakriti'];
const PILLARS = ['Knowledge', 'Meditation', 'Community', 'Seva'];
const IMPACT = [{ value: 20000, label: 'youth trained' }, { value: 1500, label: 'faculty trained' }, { value: 6, label: 'countries' }];
const VALUES = [
  { title: 'Gratitude', body: 'Recognise and appreciate everything which sustains your existence.' },
  { title: 'Forgiveness', body: 'Understand the circumstances, thoughts and actions of others without allowing resentment to govern your own actions.' },
  { title: 'Humility', body: 'Recognise the value of every being without assuming superiority.' },
];

/** Splits `text` so each key word renders in `color`. */
function marked(text: string, words: string[], color: string): ReactNode[] {
  const pattern = new RegExp(`(${words.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`);
  return text.split(pattern).map((part, i) => words.includes(part) ? <Text key={i} style={{ color }}>{part}</Text> : <Fragment key={i}>{part}</Fragment>);
}

export default function AboutScreen() {
  const router = useRouter(); const { width } = useWindowDimensions(); const { colors } = useTheme();
  const { onScroll, Provider } = useScrollWatch();
  // Explicit size: on Android an aspect-ratio box with only side margins came out narrower than the screen.
  const coverWidth = width - 2 * S.gutter;
  const volunteer = () => { press(); void openWhatsAppGroup(); };
  return <Screen place="none" contentStyle={{ paddingBottom: S.actionBottom }} scrollProps={{ onScroll }}>
    <Provider>
      <DetailHeader />
      {/* R2-ABT-01: About begins with the updated motto, exactly. */}
      <T variant="display" style={[styles.pad, styles.motto]}>We make <Text style={{ color: colors.mark }}>authenticity</Text> popular.</T>
      <T variant="lead" style={[styles.pad, styles.para]}>Mahagathe is committed to bringing the authentic understanding of Sanātana Dharma into everyday life through knowledge, meditation, community and Seva.</T>
      <View style={[styles.cover, { width: coverWidth, height: coverWidth / Z.imageRatio }]}>
        <Image source={photos.gathering} accessibilityLabel="Members of the Mahagathe Sangha together" accessibilityIgnoresInvertColors resizeMode="cover" style={fill} />
      </View>

      {MEANING ? <View style={[styles.part, styles.pad]}>
        <T variant="section">Mahagathe</T>
        <T variant="quote" color={colors.text} style={styles.para}>{marked(MEANING.a, KEY_WORDS, colors.mark)}</T>
      </View> : null}

      <View style={[styles.part, styles.pad]}>
        <T variant="section">Vision</T>
        <T variant="quote" color={colors.text} style={styles.para}>To create a caring and compassionate environment, accepting the continuity of existence.</T>
        <View style={[styles.pillars, { borderBottomColor: colors.hairline }]} accessible accessibilityLabel={`Our four pillars: ${PILLARS.join(', ')}`}>
          {PILLARS.map((p, i) => <View key={p} style={[styles.pillar, { borderTopColor: colors.hairline }, i % 2 ? [styles.pillarRight, { borderLeftColor: colors.hairline }] : null]}>
            <T variant="quoteSmall">{p}</T>
          </View>)}
        </View>
      </View>

      <View style={[styles.part, styles.pad]}>
        <T variant="section">Impact</T>
        <View style={[styles.ruled, { borderBottomColor: colors.hairline }]}>
          {IMPACT.map(item => <View key={item.label} style={[styles.figure, { borderTopColor: colors.hairline }]}>
            <View style={styles.number}><CountUp value={item.value} suffix="+" /></View>
            <T variant="lead" color={colors.meta}>{item.label}</T>
          </View>)}
        </View>
      </View>

      {/* R2-ABT-02: lineage and Guru Paramparā. */}
      <Pressable accessibilityRole="button" accessibilityLabel="Venerable Mahamuni and Our Lineage, the Guru Paramparā of the Rudra Sampradāya"
        onPress={() => router.push('/lineage')}
        style={({ pressed }) => [styles.lineage, { backgroundColor: colors.card, borderColor: colors.hairline, opacity: pressed ? Z.pressedOpacity : 1 }]}>
        <View style={{ height: Y.lineageCard, overflow: 'hidden' }}>
          <Image accessible={false} source={portrait} resizeMode="stretch"
            style={{ position: 'absolute', width: coverWidth, height: coverWidth * PHOTO_ASPECT, top: coverWidth * Y.lineageCardTop }} />
        </View>
        <View style={styles.lineageText}>
          <View style={{ flex: 1 }}>
            <T variant="section">Venerable Mahamuni and Our Lineage</T>
            <T variant="meta">The Guru Paramparā of the Rudra Sampradāya</T>
          </View>
          <Icon name="chevronRight" size={Z.smallIcon} color={colors.faint} />
        </View>
      </Pressable>

      <View style={[styles.part, styles.pad]}>
        <T variant="section">Values</T>
        <View style={[styles.ruled, { borderBottomColor: colors.hairline }]}>
          {VALUES.map(v => <View key={v.title} style={[styles.value, { borderTopColor: colors.hairline }]}>
            <T variant="section">{v.title}</T>
            <T variant="body" style={styles.valueBody}>{v.body}</T>
          </View>)}
        </View>
      </View>

      <View style={styles.part}>
        <T variant="section" style={styles.pad}>Questions</T>
        <CardRows style={styles.rows}>
          {QUESTIONS.map(item => <AccordionRow key={item.q} q={item.q} a={item.a} />)}
        </CardRows>
      </View>

      <View style={[styles.part, styles.pad]}>
        <T variant="section">Volunteer with us</T>
        <T variant="body" style={styles.para}>Offer your time, knowledge and abilities towards creating a caring and compassionate environment.</T>
        <Button label="Register to volunteer" accessibilityLabel="Register to volunteer: opens the sevaks’ WhatsApp group" onPress={volunteer} style={styles.cta} />
      </View>

      <View style={[styles.footer, styles.pad, { borderTopColor: colors.hairline }]}>
        <T variant="item">Mahagathe Foundation Public Charitable Trust</T>
        <T variant="meta" style={styles.address}>Dharmalaya, 5-156, PJR Colony, Miyapur, Hyderabad, Telangana 500050</T>
        <LinkLine links={[
          { label: 'WhatsApp', a11y: 'Chat with us on WhatsApp, +91 63640 66004', url: LINKS.whatsapp },
          { label: 'Email', a11y: 'Email contact@mahagathe.org', url: LINKS.email },
          { label: 'Call', a11y: 'Call +91 63640 66004', url: LINKS.phone },
        ]} />
        <LinkLine links={[
          { label: 'Website', a11y: 'Website, mahagathe.org', url: LINKS.website },
          { label: 'YouTube', a11y: 'YouTube, @Mahagathe', url: LINKS.youtube },
          { label: 'Instagram', a11y: 'Instagram, @mahagathe', url: LINKS.instagram },
          { label: 'Facebook', a11y: 'Facebook, Voice of Mahagathe', url: LINKS.facebook },
        ]} />
        <LinkLine links={[
          { label: 'Privacy policy', a11y: 'Privacy policy, opens mahagathe.org', url: LINKS.privacy },
          { label: 'Terms of use', a11y: 'Terms of use, opens mahagathe.org', url: LINKS.terms },
        ]} />
      </View>
    </Provider>
  </Screen>;
}

function LinkLine({ links }: { links: { label: string; a11y: string; url: string }[] }) {
  const { colors } = useTheme();
  return <View style={styles.linkLine}>
    {links.map((l, i) => <Fragment key={l.label}>
      {i ? <T variant="meta" color={colors.faint} accessibilityElementsHidden importantForAccessibility="no">·</T> : null}
      <MoreLink accessibilityLabel={l.a11y} onPress={open(l.url)}>{l.label}</MoreLink>
    </Fragment>)}
  </View>;
}

const styles = StyleSheet.create({
  pad: { paddingHorizontal: S.gutter + S.xs },
  motto: { paddingTop: S.header },
  para: { marginTop: S.row },
  part: { marginTop: S.sectionTop + S.row },
  cover: { marginHorizontal: S.gutter, marginTop: S.gutter + S.xxs, borderRadius: R.card, overflow: 'hidden' },
  pillars: { marginTop: S.gutter - S.xxs, flexDirection: 'row', flexWrap: 'wrap', borderBottomWidth: Z.border },
  pillar: { width: '50%', paddingVertical: S.input, borderTopWidth: Z.border },
  pillarRight: { borderLeftWidth: Z.border, paddingLeft: S.cardPad },
  ruled: { marginTop: S.md, borderBottomWidth: Z.border },
  figure: { paddingVertical: S.cardPad, borderTopWidth: Z.border, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: S.input },
  number: { minWidth: Y.impactLabelMin },
  lineage: { marginHorizontal: S.gutter, marginTop: S.sectionTop + S.row, borderRadius: R.card, borderWidth: Z.border, overflow: 'hidden' },
  lineageText: { flexDirection: 'row', alignItems: 'center', gap: S.row, padding: S.cardPad },
  value: { paddingVertical: S.cardPad, borderTopWidth: Z.border },
  valueBody: { marginTop: S.sm },
  rows: { marginHorizontal: S.gutter, marginTop: S.header },
  cta: { marginTop: S.gutter - S.xxs },
  footer: { marginTop: S.sectionTop + S.header, paddingTop: S.gutter, borderTopWidth: Z.border },
  address: { marginTop: S.xs },
  linkLine: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: S.sm },
});
/** Explicit size: on web an absolute-fill Image keeps the asset's own pixel size. */
const fill = { width: '100%', height: '100%' } as const;
