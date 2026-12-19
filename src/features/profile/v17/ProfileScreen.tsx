import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { Alert, Linking, StyleSheet, View } from 'react-native';

import {
  Button, Card, CardRows, DetailHeader, IdentityHeader, LampRing, ListRow, Screen, SectionTitle, Skeleton, Slot,
  T, TimePill, Toggle,
} from '@/components/ui/v17';
import {
  MEDITATION_REGISTRATION_ONLY, formatReminderTime, formatRupees, askExactAlarms, askNotificationPermission, exactAlarmsAllowed, isUnder18, profileAgeBand, useAccount, useInvolvement, useOnboarding, usePlans, useProfile, useProfileIdentity, useReminders, useSavedCount,
  useUpdateProfile, type OnboardingAgeBand,
} from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Size as Z, v17Space as S } from '@/theme/tokens';
import { AgeSheet, appearanceLabel, AppearanceSheet, DeleteSheet, NameSheet, TimeSheet } from './sheets';

type Sheet = null | 'daily' | 'word' | 'reading' | 'appearance' | 'name' | 'age' | 'delete';
const DEFAULT_DAILY = '06:00';
const DEFAULT_WORD = '07:00';
const DEFAULT_READING = '19:00';

/** After a reminder is turned on. When the phone no longer asks, only its settings can allow notifications. */
async function allowReminders() {
  const permission = await askNotificationPermission();
  if (permission === 'granted') {
    if (await exactAlarmsAllowed()) return;
    Alert.alert('Reminders on time', 'To receive reminders at the exact time, allow Mahagathe to set alarms and reminders on the next screen. Without it, a reminder can come a few minutes late.', [
      { text: 'Not now', style: 'cancel' }, { text: 'Continue', onPress: () => { void askExactAlarms(); } },
    ]);
    return;
  }
  if (permission !== 'blocked') return;
  Alert.alert('Notifications are off', 'Allow notifications for Mahagathe in your phone’s settings to receive this reminder.', [
    { text: 'Not now', style: 'cancel' }, { text: 'Open settings', onPress: () => { void Linking.openSettings(); } },
  ]);
}

function Group({ children, style }: { children: React.ReactNode; style?: object }) {
  return <View style={[styles.group, style]}><CardRows>{children}</CardRows></View>;
}

export default function ProfileScreen() {
  const router = useRouter();
  const { appearance, colors } = useTheme();
  const go = (href: string) => router.push(href as Href);
  const identity = useProfileIdentity(); const profile = useProfile();
  const involvement = useInvolvement();
  const plans = usePlans();
  const reminders = useReminders();
  const saved = useSavedCount();
  const account = useAccount(); const onboarding = useOnboarding(); const updateProfile = useUpdateProfile();
  const [sheet, setSheet] = useState<Sheet>(null);
  const close = () => setSheet(null);

  if (!identity || !involvement || !plans) {
    return <Screen place="none"><DetailHeader backLabel="Home" /><View style={styles.loading}><Skeleton height={Z.row} /><Skeleton height={Z.row * 5} /><Skeleton height={Z.row * 3} /></View></Screen>;
  }
  const { practice, reading, seva, dana, membership, guna } = involvement;
  const guest = !identity.signedIn;
  const { daily, word, reading: readingReminder } = reminders;
  // NOT-05: a switch shows on only when the phone will really deliver the reminder.
  const delivered = reminders.permission === 'granted' || reminders.permission === 'unavailable';
  const savedMeta = saved === undefined ? undefined : saved === 0 ? 'Nothing saved yet' : saved === 1 ? '1 word or episode' : `${saved} words and episodes`;
  // PRO-03 / PRO-04 / PRO-05: saved on this phone and, signed in, on the account; a minor goes on to guardian consent.
  const saveAge = async (band: OnboardingAgeBand) => {
    if (!guest) await updateProfile({ ageBand: profileAgeBand(band) });
    onboarding?.setAgeBand(band);
    close();
    if (isUnder18(band) && onboarding?.consent !== 'approved') router.push({ pathname: '/onboarding/consent', params: { then: '/profile' } });
  };
  const ageRow = <ListRow icon="users" title="Age group" right={<T variant="meta">{identity.ageBandLabel ?? 'Not set'}</T>} onPress={() => setSheet('age')} accessibilityLabel={`Age group, ${identity.ageBandLabel ?? 'not set'}. Change`} />;
  const signOut = async () => { await account.signOut(); router.replace('/welcome'); };
  const remove = async () => { await account.deleteAccount(); close(); router.replace('/welcome'); };

  const reminderRows = <Group>
    {/* Alpha has no practice in the app, so there is nothing to be reminded of. */}
    {MEDITATION_REGISTRATION_ONLY ? null : <ListRow icon="bell" title="Daily practice" meta={daily.on ? 'Tap the time to change it' : daily.time ? undefined : 'Off until you choose a time'} right={<View style={styles.control}>
      {daily.time ? <TimePill disabled={!daily.on} onPress={() => setSheet('daily')}>{formatReminderTime(daily.time)}</TimePill> : null}
      <Toggle accessibilityLabel="Daily practice reminder" value={daily.on} onValueChange={on => { if (on && !daily.time) setSheet('daily'); else reminders.setDaily({ on }); }} /></View>} />}
    <ListRow icon="leafi" title="Venerable Mahamuni’s word" right={<View style={styles.control}>
      {word.time ? <TimePill disabled={!delivered || !word.on} onPress={() => setSheet('word')}>{formatReminderTime(word.time)}</TimePill> : null}
      <Toggle accessibilityLabel="Venerable Mahamuni’s word reminder" value={delivered && word.on} onValueChange={on => { reminders.setWord({ on }); if (on) void allowReminders(); }} /></View>} />
    {/* NOT-01 / D05: one reading reminder a day; it opens the next episode (NOT-04). */}
    <ListRow icon="bookText" title="Mahābhārata reading" right={<View style={styles.control}>
      {readingReminder.time ? <TimePill disabled={!delivered || !readingReminder.on} onPress={() => setSheet('reading')}>{formatReminderTime(readingReminder.time)}</TimePill> : null}
      <Toggle accessibilityLabel="Mahābhārata reading reminder" value={delivered && readingReminder.on} onValueChange={on => { reminders.setReading({ on }); if (on) void allowReminders(); }} /></View>} />
    {/* S-REG: no RSVP, so there are no "gatherings I’m going to" to remind about. */}
  </Group>;

  const practiceRow = <ListRow lead={<LampRing lit={practice.lit} size={34} count={false} />} onPress={() => go('/mandala')}
    title={practice.lit > 0 ? practice.title ?? 'Practice' : 'No lamps lit yet'}
    meta={practice.lit > 0 ? `Practising · ${practice.lit} of ${practice.total} lamps lit` : 'See your Mandala'}
    accessibilityLabel={practice.lit > 0 ? `${practice.title ?? 'Practice'}, ${practice.lit} of ${practice.total} lamps lit` : 'No lamps lit yet, see your Mandala'} />;
  const gunaRow = guna
    ? <ListRow mark="गुण" title={`Your guna: ${guna.name}`} meta={`Gunometer · ${guna.takenOn} · View or take it again`} onPress={() => go('/gunometer/result?from=profile')} />
    : <ListRow mark="गुण" title="Understand Your Nature" meta="You haven’t taken the Gunometer yet. About five minutes, private." onPress={() => go('/gunometer/intro')} />;

  return <>
    <Screen place="none">
      <DetailHeader backLabel="Home" />
      <IdentityHeader initial={identity.initial} photoUrl={identity.photoUrl} name={identity.name} sub={identity.phone ?? 'On this phone only'} onEdit={() => setSheet('name')} />
      {guest ? <View style={[styles.group, { marginTop: S.gutter - S.xs }]}><Card>
        <T variant="section">{MEDITATION_REGISTRATION_ONLY ? 'Keep your teachings safe' : 'Keep your lamps safe'}</T>
        <T variant="body" color={colors.meta} style={{ marginTop: S.xs }}>{MEDITATION_REGISTRATION_ONLY ? 'Sign in to retain your saved teachings.' : 'Sign in to retain your practice progress and saved teachings.'}</T>
        <Button label="Sign in" kind="secondary" size="small" style={{ marginTop: S.row }} onPress={() => go('/sign-in')} />
      </Card></View> : null}

      <SectionTitle style={{ marginTop: S.gutter + S.xs }}>Your part in Mahagathe</SectionTitle>
      <Group>
        {/* ACC-04: Explorers have no Mandala to show. */}
        {guest || MEDITATION_REGISTRATION_ONLY ? null : practiceRow}
        {reading ? <ListRow mark={reading.mark} title={reading.title} meta={`Reading · episode ${reading.number} of ${reading.total}`} onPress={() => go(`/episode/${reading.episodeId}`)} /> : null}
        {seva ? <ListRow icon="people" title="Seva with" titleAfter={<Slot label={seva.vibhaga ?? 'vibhāga'} />}
          meta={<View style={styles.inline}><T variant="meta">Volunteering since</T><Slot label={seva.since ?? 'month'} /></View>}
          accessibilityLabel="Seva, vibhāga and start month to come" onPress={() => go('/(tabs)/sangha')} /> : null}
        {dana ? <ListRow icon="gift" title={`${formatRupees(dana.amount)} a month${dana.purpose ? ` to ${dana.purpose}` : ''}`}
          meta={[dana.last ? `Last given ${dana.last}` : null, dana.next ? `next on ${dana.next}` : null].filter(Boolean).join(' · ')} onPress={() => go('/gift')} /> : null}
        {membership ? <ListRow mark={membership.mark} title={membership.name} meta={membership.status} onPress={() => go(`/programme/${membership.programmeId}`)} /> : null}
        {gunaRow}
      </Group>

      {!guest ? <>
        <SectionTitle>Your plans</SectionTitle>
        <Group>
          {plans.length ? plans.map(plan => <ListRow key={plan.id} icon="cal" title={`${plan.title}${plan.kind === 'class' && !/class/i.test(plan.title) ? ' class' : ''}`} meta={`${plan.when} · you’re going`} onPress={() => go(plan.href)} />)
            : <ListRow icon="cal" title="Nothing planned yet" meta="See what’s coming in Sangha" onPress={() => go('/(tabs)/sangha')} />}
        </Group>
      </> : null}

      <SectionTitle>Reminders</SectionTitle>
      {reminderRows}
      {reminders.permission === 'blocked' ? <T variant="meta" style={styles.about}>Notifications are off for Mahagathe in your phone’s settings. Turn on a reminder to open them.</T> : null}

      <Group style={styles.next}>
        {/* D03: saving is for signed-in readers. */}
        {guest ? null : <ListRow icon="save" title="Saved" meta={savedMeta} onPress={() => go('/saved')} />}
        {guest ? <ListRow icon="gift" title="Give dāna" onPress={() => go('/give')} /> : <ListRow icon="receipt" title="Donation receipts" onPress={() => go('/receipts')} />}
        <ListRow icon="info" title="About Mahagathe" onPress={() => go('/about')} />
        {guest ? <ListRow icon="moon" title="Appearance" right={<T variant="meta">{appearanceLabel(appearance)}</T>} onPress={() => setSheet('appearance')} accessibilityLabel={`Appearance, ${appearanceLabel(appearance)}`} /> : null}
        {guest ? ageRow : null}
      </Group>

      {!guest ? <>
        <SectionTitle>Settings</SectionTitle>
        <Group>
          <ListRow icon="globe" title="Language" right={<T variant="meta">English</T>} />
          <ListRow icon="moon" title="Appearance" right={<T variant="meta">{appearanceLabel(appearance)}</T>} onPress={() => setSheet('appearance')} accessibilityLabel={`Appearance, ${appearanceLabel(appearance)}`} />
          {ageRow}
        </Group>
        <SectionTitle>Account</SectionTitle>
        <Group style={styles.last}>
          {/* Adults keep one mobile on the account (asked once after sign-in, so every adult has one); it is changed here, not through sign-in. */}
          {profile?.hasPhone ? <ListRow icon="phone" title="Mobile number" right={profile?.phoneMasked ? <T variant="meta">{profile.phoneMasked}</T> : undefined}
            accessibilityLabel={`Mobile number${profile?.phoneMasked ? `, ${profile.phoneMasked}` : ''}. Change`} onPress={() => go('/onboarding/phone?change=1')} /> : null}
          <ListRow icon="back" title="Sign out" meta="Sign out of your account." right="none" onPress={signOut} />
          <ListRow icon="close" title="Delete account" right="none" titleColor={colors.redText} onPress={() => setSheet('delete')} />
        </Group>
      </> : <View style={{ height: S.actionBottom }} />}
    </Screen>

    <TimeSheet visible={sheet === 'daily'} title="Daily practice reminder" time={daily.time} defaultTime={DEFAULT_DAILY} on={daily.on}
      onSave={time => reminders.setDaily({ time, on: true })} onTurnOff={() => reminders.setDaily({ on: false })} onClose={close} />
    <TimeSheet visible={sheet === 'word'} title="Venerable Mahamuni’s word" time={word.time} defaultTime={DEFAULT_WORD} on={word.on}
      onSave={time => { reminders.setWord({ time, on: true }); void allowReminders(); }} onTurnOff={() => reminders.setWord({ on: false })} onClose={close} />
    <TimeSheet visible={sheet === 'reading'} title="Mahābhārata reading" time={readingReminder.time} defaultTime={DEFAULT_READING} on={readingReminder.on}
      onSave={time => { reminders.setReading({ time, on: true }); void allowReminders(); }} onTurnOff={() => reminders.setReading({ on: false })} onClose={close} />
    <AgeSheet visible={sheet === 'age'} value={onboarding?.ageBand} onSave={saveAge} onClose={close} />
    <AppearanceSheet visible={sheet === 'appearance'} onClose={close} />
    <NameSheet visible={sheet === 'name'} name={identity.name} onSave={identity.setName} onClose={close} />
    <DeleteSheet visible={sheet === 'delete'} gift={dana?.amount ?? null} onConfirm={remove} onClose={close} />
  </>;
}

const styles = StyleSheet.create({
  about: { marginHorizontal: S.gutter, marginTop: S.sm },
  group: { marginHorizontal: S.gutter },
  next: { marginTop: S.cardGap },
  last: { marginBottom: S.actionBottom },
  loading: { paddingHorizontal: S.gutter, paddingTop: S.header, gap: S.cardGap },
  control: { flexDirection: 'row', alignItems: 'center', gap: S.lg },
  inline: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: S.md },
});
