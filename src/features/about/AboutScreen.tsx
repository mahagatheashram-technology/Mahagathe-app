import { useRouter } from 'expo-router';
import { Image, Linking, Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';

import { Portrait } from '@/components/ui/Portrait';

import { CardRows, DetailHeader, Emblem, FactRow, FlowText, ListRow, Screen, SectionTitle, T } from '@/components/ui/v17';
import { FAQ, photos } from '@/data';
import { openWhatsAppGroup } from '@/features/sangha/whatsappGroup';
import { v17Area, v17Radii as R, v17Size as Z, v17Space as S } from '@/theme/tokens';

/**
 * About Mahagathe ("What is Mahagathe?"): the Foundation, its values, how to find it online and how to volunteer.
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
};
const open = (url: string) => () => { void Linking.openURL(url); };
export default function AboutScreen() {
  const router = useRouter(); const { width } = useWindowDimensions();
  // Explicit size: on Android an aspect-ratio box with only side margins came out narrower than the screen.
  const coverWidth = width - 2 * S.gutter;
  return <Screen place="none" contentStyle={{ paddingBottom: S.actionBottom }}>
    <DetailHeader />
    {/* R2-ABT-01: About begins with the updated motto, exactly. */}
    <T variant="section" style={styles.motto}>We make authenticity popular.</T>
    <View style={[styles.cover, { width: coverWidth, height: coverWidth / Z.imageWide }]}><Image source={photos.gathering} accessibilityLabel="Members of the Mahagathe Sangha together" accessibilityIgnoresInvertColors resizeMode="cover" style={fill} /></View>
    <View style={styles.title}><Emblem size={v17Area.aboutEmblem} /><T variant="title" style={{ flex: 1 }}>Mahagathe Foundation</T></View>
    <T variant="lead" style={styles.lead}>Mahagathe is committed to bringing the authentic understanding of Sanātana Dharma into everyday life through knowledge, meditation, community and Seva.</T>
    <SectionTitle style={styles.head}>Vision</SectionTitle>
    <T variant="body" style={styles.copy}>To create a caring and compassionate environment, accepting the continuity of existence.</T>
    <SectionTitle>Values</SectionTitle>
    <CardRows style={styles.rows}>
      <FactRow icon="leafi" title="Gratitude" body="Recognise and appreciate everything which sustains your existence." />
      <FactRow icon="people" title="Forgiveness" body="Understand the circumstances, thoughts and actions of others without allowing resentment to govern your own actions." />
      <FactRow icon="users" title="Humility" body="Recognise the value of every being without assuming superiority." />
    </CardRows>
    <SectionTitle>Impact</SectionTitle>
    <CardRows style={styles.rows}>
      <ListRow icon="globe" title="6+ countries impacted" right="none" />
      <ListRow icon="users" title="20,000+ youth trained" right="none" />
      <ListRow icon="people" title="1,500+ faculty trained" right="none" />
    </CardRows>
    <CardRows style={styles.rows}>
      <FactRow icon="person" title="Who runs it" body="The Mahagathe Foundation Public Charitable Trust. The teachings come from Venerable Mahamuni and the teachers of the ashram." />
      <FactRow icon="pin" title="Where to find us" body="Dharmalaya, 5-156, PJR Colony, Miyapur, Hyderabad, Telangana 500050" />
    </CardRows>
    {/* R2-ABT-02: lineage and Guru Paramparā. */}
    <CardRows style={styles.rows}>
      <ListRow lead={<Portrait size={Z.lead} />} title="Our Lineage" meta="The Guru Paramparā of the Rudra Sampradāya" onPress={() => router.push('/lineage')} />
    </CardRows>
    <SectionTitle>Questions</SectionTitle>
    <CardRows style={styles.rows}>
      {FAQ.map(item => <View key={item.q} style={styles.faq}><T variant="item">{item.q}</T><T variant="body">{item.a}</T></View>)}
    </CardRows>
    <SectionTitle>Find us online</SectionTitle>
    <CardRows style={styles.rows}>
      <ListRow icon="globe" title="Website" meta="mahagathe.org" onPress={open(LINKS.website)} />
      <ListRow icon="video" title="YouTube" meta="@Mahagathe" onPress={open(LINKS.youtube)} />
      <ListRow icon="image" title="Instagram" meta="@mahagathe" onPress={open(LINKS.instagram)} />
      <ListRow icon="people" title="Facebook" meta="Voice of Mahagathe" onPress={open(LINKS.facebook)} />
    </CardRows>
    <SectionTitle>Volunteer with us</SectionTitle>
    <T variant="body" style={styles.copy}>Offer your time, knowledge and abilities towards creating a caring and compassionate environment.</T>
    <CardRows style={styles.rows}>
      <ListRow icon="people" title="Register to volunteer" meta="Join our sevaks’ WhatsApp group" onPress={openWhatsAppGroup} />
      <ListRow icon="message" title="WhatsApp" meta="Chat with us on +91 63640 66004" onPress={open(LINKS.whatsapp)} />
      <ListRow icon="mail" title="Email" meta="contact@mahagathe.org" onPress={open(LINKS.email)} />
      <ListRow icon="phone" title="Phone" meta="+91 63640 66004" onPress={open(LINKS.phone)} />
    </CardRows>
    <Pressable accessibilityRole="link" accessibilityLabel="Questions? Write to contact@mahagathe.org" onPress={open(LINKS.email)} style={styles.contact}>
      <FlowText parts={['Questions? Write to', { strong: 'contact@mahagathe.org' }]} />
    </Pressable>
  </Screen>;
}
const styles = StyleSheet.create({
  cover: { marginHorizontal: S.gutter, marginTop: S.header, borderRadius: R.card, overflow: 'hidden' },
  title: { paddingTop: S.gutter, paddingHorizontal: S.gutter + S.xs, flexDirection: 'row', alignItems: 'center', gap: S.input },
  head: { marginTop: S.gutter }, copy: { paddingHorizontal: S.gutter + S.xs }, motto: { paddingTop: S.header, paddingHorizontal: S.gutter + S.xs },
  faq: { paddingVertical: S.row, paddingHorizontal: S.cardPad, gap: S.xs },
  lead: { paddingTop: S.input, paddingHorizontal: S.gutter + S.xs },
  rows: { marginHorizontal: S.gutter, marginTop: S.gutter },
  contact: { minHeight: Z.touch, justifyContent: 'center', paddingTop: S.header, paddingHorizontal: S.gutter + S.xs },
});
/** Explicit size: on web an absolute-fill Image keeps the asset's own pixel size. */
const fill = { width: '100%', height: '100%' } as const;
