import { useRouter } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { MEDITATION_REGISTRATION_ONLY, isLiveBackend, useDailyReminder, useDemoAdvanceMeditation, usePracticeAccess, usePracticeCount, useTodayPractice, type MeditationPractice, type PracticeAccessState } from '@/data';
import { formatReminder } from '@/features/sadhana/format';
import {
  Button, CardRows, ListRow, LampRing, LockDot, MoreLink, NumDot, Screen, SectionTitle,
  Skeleton, T, TabHeader,
} from '@/components/ui/v17';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Size as Z, v17Space as S } from '@/theme/tokens';
import {
  ACCESS_LINE, ACCESS_TITLE, BEGIN_PRACTICE, CURRENT_PHASE, REGISTER_FOR, DHYANBHAARI_CTA, DHYANBHAARI_ELIGIBLE, DHYANBHAARI_LOCKED, MANDALA_COMMITMENT, SAMATHA_INTRO,
  SIGN_IN_TO_BEGIN, SIGN_IN_TO_PRACTISE, SITTING_MINUTES,
} from './copy';

/** Round 2: the line (and, in a zero-key demo, a stand-in for staff approval) for a registration in progress. */
function AccessStatus({ practice, state }: { practice: MeditationPractice; state: Exclude<PracticeAccessState, 'loading' | 'guest' | 'none' | 'approved'> }) {
  const advance = useDemoAdvanceMeditation();
  return <View style={styles.status} accessibilityLiveRegion="polite">
    <T variant="item">{ACCESS_TITLE[state]}</T>
    <T variant="body" tone="meta">{ACCESS_LINE[state]}</T>
    {isLiveBackend || MEDITATION_REGISTRATION_ONLY ? null : <Button kind="secondary" size="small" label="Demo only: next step" style={styles.demo}
      accessibilityLabel={`Demo only. Move ${practice === 'samatha' ? 'Samatha' : 'Dhyanbhaari'} access to the next step, as the Mahagathe team would.`} onPress={() => { void advance(practice); }} />}
  </View>;
}

/**
 * Practice tab: lamps, begin, the path of practice, the daily reminder. Explorers get the information and a sign-in
 * (ACC-02 / ACC-03). Round 2 (R2-MED-01): members register, attend the introductory session and are approved by
 * Mahagathe before the lamps and Begin Practice appear. Alpha (MEDITATION_REGISTRATION_ONLY) stops at registration.
 */
export function PracticeScreen() {
  const router = useRouter();
  const { place } = useTheme();
  const count = usePracticeCount();
  const reminder = useDailyReminder();
  const practice = useTodayPractice();
  const access = usePracticeAccess();
  const samatha = access.samatha;
  const member = samatha !== 'guest';
  const approved = samatha === 'approved';
  const first = count?.lit === 0;
  const eligible = access.dhyanbhaariEligible || (approved && !!count && count.lit >= count.total);
  const accent = place('practice').accent;
  const dhyanbhaari = access.dhyanbhaari;
  return <Screen place="practice">
    <TabHeader title="Practice" />
    {samatha === 'loading' ? <View style={styles.hero}><Skeleton width={Z.lampRing} height={Z.lampRing} /></View>
    : member && !approved ? <View style={styles.guest}>
      <T variant="section">{practice?.title ?? 'Samatha Meditation'}</T>
      <T variant="body" tone="meta">{SAMATHA_INTRO}</T>
      {samatha === 'none'
        ? <Button label={REGISTER_FOR.samatha} style={styles.guestButton} onPress={() => router.push({ pathname: '/practice/register', params: { practice: 'samatha' } })} />
        : <AccessStatus practice="samatha" state={samatha} />}
    </View>
    : member ? <View style={styles.hero}>
      {count === undefined ? <Skeleton width={Z.lampRing} height={Z.lampRing} />
        : <LampRing lit={count.lit} size={200} place="practice" />}
      {count && !first ? <MoreLink color={accent} onPress={() => router.push('/mandala')} style={styles.centre}>See your Mandala</MoreLink> : null}
      {count ? <T variant="body" tone="meta" style={[styles.copy, { marginTop: first ? S.row : 0 }]}>{MANDALA_COMMITMENT}</T> : null}
      <Button icon="play" label={BEGIN_PRACTICE} disabled={count === undefined} onPress={() => router.push('/practice/checklist')} />
    </View> : <View style={styles.guest}>
      {/* ACC-04 / PRA-01: no lamps or Mandala progress without an account. */}
      <T variant="section">{practice?.title ?? 'Samatha Meditation'}</T>
      <T variant="body" tone="meta">{SAMATHA_INTRO}</T>
      <T variant="body">{SIGN_IN_TO_PRACTISE}</T>
      <Button label={SIGN_IN_TO_BEGIN} style={styles.guestButton} onPress={() => router.push({ pathname: '/sign-in', params: { then: '/(tabs)/practice', reason: 'practice' } })} />
    </View>}
    <SectionTitle>The path of practice</SectionTitle>
    <CardRows style={styles.card}>
      <View style={styles.step}>
        <NumDot place="practice">1</NumDot>
        <View style={styles.stepCopy}>
          <T variant="item">{practice?.title ?? ''}</T>
          {practice ? <T variant="caption" tone="meta">{practice.subtitle}</T> : null}
          {/* PRA-10: Explorers already read this above the sign-in button. */}
          {approved ? <T variant="meta">{SAMATHA_INTRO}</T> : null}
          <T variant="meta">About {SITTING_MINUTES} min.</T>
          {approved ? <T variant="caption" color={accent} style={styles.practising}>{CURRENT_PHASE}</T> : null}
        </View>
      </View>
      <View style={styles.step}>
        {eligible ? <NumDot place="practice">2</NumDot> : <LockDot tint={accent} />}
        <View style={styles.stepCopy}>
          <T variant="item">Dhyanbhaari</T>
          {/* R2-MED-03: eligibility opens registration only; staff approval opens the practice. */}
          {dhyanbhaari === 'approved'
            ? <Button size="small" icon="play" label={BEGIN_PRACTICE} onPress={() => router.push({ pathname: '/player/[id]', params: { id: 'dhyanbhaari' } })} style={styles.classes} />
            : dhyanbhaari === 'registered' || dhyanbhaari === 'attendancePending' || dhyanbhaari === 'awaitingApproval'
              ? <AccessStatus practice="dhyanbhaari" state={dhyanbhaari} />
              : <>
                <T variant="meta">{eligible ? DHYANBHAARI_ELIGIBLE : DHYANBHAARI_LOCKED}</T>
                {eligible
                  ? <Button kind="secondary" size="small" label={REGISTER_FOR.dhyanbhaari} onPress={() => router.push({ pathname: '/practice/register', params: { practice: 'dhyanbhaari' } })} style={styles.classes} />
                  : MEDITATION_REGISTRATION_ONLY ? null : <Button kind="secondary" size="small" label={DHYANBHAARI_CTA} onPress={() => router.push('/programme/dhyanodaya')} style={styles.classes} />}
              </>}
        </View>
      </View>
    </CardRows>
    {MEDITATION_REGISTRATION_ONLY ? <View style={styles.end} /> : <CardRows style={styles.reminder}>
      <ListRow icon="bell" tint={accent} title="Daily reminder" meta={reminder === undefined ? undefined : reminder.time ? `${formatReminder(reminder.time)} · change in Profile` : 'Off · set it in Profile'}
        accessibilityLabel={reminder?.time ? `Daily reminder, ${formatReminder(reminder.time)}. Change in Profile` : 'Daily reminder, off. Set it in Profile'} onPress={() => router.push('/profile')} />
    </CardRows>}
  </Screen>;
}
const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingHorizontal: S.gutter, paddingTop: S.row },
  centre: { alignSelf: 'center' },
  guest: { paddingHorizontal: S.gutter + S.xs, paddingTop: S.row, gap: S.sm },
  guestButton: { marginTop: S.md },
  copy: { textAlign: 'center', marginHorizontal: S.row, marginBottom: S.header },
  card: { marginHorizontal: S.gutter },
  step: { flexDirection: 'row', gap: S.row + S.xxs, padding: S.cardPad },
  stepCopy: { flex: 1, minWidth: 0, gap: S.xxs },
  practising: { fontFamily: fonts.uiSemibold, marginTop: S.xs },
  classes: { marginTop: S.lg },
  status: { gap: S.xs, marginTop: S.md },
  demo: { alignSelf: 'flex-start', marginTop: S.sm },
  end: { height: S.actionTop + S.xs },
  reminder: { marginHorizontal: S.gutter, marginTop: S.cardGap, marginBottom: S.actionTop + S.xs },
});
