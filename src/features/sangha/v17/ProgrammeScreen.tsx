import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button, DetailHeader, HeroHeader, ImageSlot, Screen, Slot, T } from '@/components/ui/v17';
import { photos, useProgramme, useProgrammeRegistration, type Programme } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Size as Z, v17Space as S } from '@/theme/tokens';
import { Foot, Note, TitleBlock } from './parts';

/**
 * A programme page (PRG, confirmed): intro, what we do, and Register, which opens the common registration form
 * (NEW-03). No fixed fees, schedules, enrolment steps or class RSVPs (S49.07, S51–53, PRG-FIELDS).
 */
export function ProgrammeScreen({ id }: { id: string }) {
  const router = useRouter();
  const programme = useProgramme(id);
  const { submitted } = useProgrammeRegistration(id);
  const back = () => router.canGoBack() ? router.back() : router.replace('/(tabs)/sangha');
  if (!programme) return <Screen place="sangha"><DetailHeader backLabel="Sangha" onBack={back} /><TitleBlock wide title="This programme isn’t available" sub="Programmes are listed on the Sangha tab." /></Screen>;
  const hero = !!programme.heroPhoto;
  return <Screen place="sangha" edgeToEdgeTop={hero} footer={<Foot note={programme.parentNote}>
    {submitted ? <Note icon="check" centered>We have received your registration.</Note> : null}
    <Button kind={submitted ? 'secondary' : 'primary'} label="Register" onPress={() => router.push({ pathname: '/register/[programme]', params: { programme: programme.id } })} />
  </Foot>}>
    {hero ? <HeroHeader source={photos[programme.heroPhoto!]} slot={{ caption: `Photo · ${programme.name}`, icon: 'group' }} backLabel="Sangha" onBack={back} accessibilityLabel={programme.name} />
      : <><DetailHeader backLabel="Sangha" onBack={back} />
        <ImageSlot place="sangha" icon="group" ratio={Z.imageWide} caption={`Photo · ${programme.name}`} style={styles.cover} /></>}
    <TitleBlock wide hero={hero} mark={programme.titleDev} title={programme.name} sub={<View style={styles.intro}><About programme={programme} /></View>} />
    <View style={styles.end} />
  </Screen>;
}

/** "What is it?" and "What we do" (approved), or a placeholder until the programme page is delivered. */
function About({ programme }: { programme: Programme }) {
  const { colors } = useTheme();
  const ready = programme.about && !programme.about.startsWith('[');
  if (!ready) return <Slot label={`what ${programme.name} is, approved by the team`} />;
  return <>
    <T variant="item">What is it?</T><T variant="body" color={colors.meta}>{programme.about}</T>
    {programme.whatWeDo ? <><T variant="item">What we do</T><T variant="body" color={colors.meta}>{programme.whatWeDo}</T></> : null}
  </>;
}

const styles = StyleSheet.create({
  cover: { marginHorizontal: S.gutter, marginTop: S.header }, intro: { gap: S.row, marginTop: S.sm }, end: { height: S.sectionTop },
});
