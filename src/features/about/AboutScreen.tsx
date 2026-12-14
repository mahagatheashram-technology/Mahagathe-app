import { useRouter } from 'expo-router';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { Portrait } from '@/components/ui/Portrait';

import { CardRows, DetailHeader, Emblem, FactRow, FlowText, ImageSlot, ListRow, Screen, SectionTitle, Slot, T } from '@/components/ui/v17';
import { FAQ } from '@/data';
import { v17Area, v17Size as Z, v17Space as S } from '@/theme/tokens';

/**
 * About Mahagathe ("What is Mahagathe?"): the Foundation, its values, how to find it online and how to volunteer.
 * ABT-01 – ABT-04: the official website, social links and the WhatsApp, email and phone details are still to be
 * supplied and verified by the team, so each shows a dashed slot until then. Nothing is linked that is not confirmed.
 */
export default function AboutScreen() {
  const router = useRouter();
  return <Screen place="none" contentStyle={{ paddingBottom: S.actionBottom }}>
    <DetailHeader />
    {/* R2-ABT-01: About begins with the updated motto, exactly. */}
    <T variant="section" style={styles.motto}>We make authenticity popular.</T>
    <ImageSlot place="home" icon="landscape" ratio={Z.imageWide} caption="Photo · Mahagathe Ashram" style={styles.cover} />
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
      <ListRow icon="globe" title="6+ countries reached" right="none" />
      <ListRow icon="users" title="20,000+ youth trained" right="none" />
      <ListRow icon="people" title="1,500+ faculty trained" right="none" />
    </CardRows>
    <CardRows style={styles.rows}>
      <FactRow icon="person" title="Who runs it" body={<FlowText parts={['The Mahagathe Foundation, a charitable trust', { slot: 'registration' }, '. The teachings come from the Mahamuni and the teachers of the ashram.']} />} />
      <FactRow icon="pin" title="Where the ashram is" body={<FlowText parts={['Mahagathe Ashram,', { slot: 'city, state' }, '. Visitors are welcome at gatherings.']} />} />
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
      <ListRow icon="globe" title="Website" meta={<Slot label="official website, to confirm" />} right="none" />
      <ListRow icon="video" title="YouTube" meta={<Slot label="channel link, to confirm" />} right="none" />
      <ListRow icon="image" title="Instagram" meta={<Slot label="profile link, to confirm" />} right="none" />
      <ListRow icon="people" title="Facebook" meta={<Slot label="page link, to confirm" />} right="none" />
      <ListRow icon="users" title="LinkedIn" meta={<Slot label="page link, to confirm" />} right="none" />
    </CardRows>
    <SectionTitle>Volunteer with us</SectionTitle>
    <T variant="body" style={styles.copy}>Offer your time, knowledge and abilities towards creating a caring and compassionate environment.</T>
    <CardRows style={styles.rows}>
      <ListRow icon="message" title="WhatsApp" meta={<Slot label="number, to confirm" />} right="none" />
      <ListRow icon="mail" title="Email" meta={<Slot label="address, to confirm" />} right="none" />
      <ListRow icon="phone" title="Phone" meta={<Slot label="number, to confirm" />} right="none" />
    </CardRows>
    <Pressable accessibilityRole="link" accessibilityLabel="Questions? Write to contact@mahagathe.org" onPress={() => { void Linking.openURL('mailto:contact@mahagathe.org'); }} style={styles.contact}>
      <FlowText parts={['Questions? Write to', { strong: 'contact@mahagathe.org' }]} />
    </Pressable>
  </Screen>;
}
const styles = StyleSheet.create({
  cover: { marginHorizontal: S.gutter, marginTop: S.header },
  title: { paddingTop: S.gutter, paddingHorizontal: S.gutter + S.xs, flexDirection: 'row', alignItems: 'center', gap: S.input },
  head: { marginTop: S.gutter }, copy: { paddingHorizontal: S.gutter + S.xs }, motto: { paddingTop: S.header, paddingHorizontal: S.gutter + S.xs },
  faq: { paddingVertical: S.row, paddingHorizontal: S.cardPad, gap: S.xs },
  lead: { paddingTop: S.input, paddingHorizontal: S.gutter + S.xs },
  rows: { marginHorizontal: S.gutter, marginTop: S.gutter },
  contact: { minHeight: Z.touch, justifyContent: 'center', paddingTop: S.header, paddingHorizontal: S.gutter + S.xs },
});
