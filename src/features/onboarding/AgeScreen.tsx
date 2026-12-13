import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BottomActions, Button, FocusHeader, Screen } from '@/components/ui/v17';
import { ONBOARDING_AGE_BANDS, isUnder18, profileAgeBand, useOnboarding, useProfile, useSession, useUpdateProfile, type OnboardingAgeBand } from '@/data';
import { ChoiceGrid } from '@/features/riddle/ChoiceGrid';
import { v17Space as S } from '@/theme/tokens';
import { FlowFrame, FlowTitle, Hint, flowGutter } from './Flow';

/** Bands only, never a birthday. Under 18 goes on to ask a parent or guardian. */
export default function AgeScreen() {
  const router = useRouter(); const onboarding = useOnboarding();
  const { status } = useSession(); const profile = useProfile(); const updateProfile = useUpdateProfile();
  const [band, setBand] = useState<OnboardingAgeBand | undefined>(onboarding?.ageBand);
  const [busy, setBusy] = useState(false);
  const next = async () => {
    if (!band || busy) return;
    setBusy(true);
    onboarding?.setAgeBand(band);
    // A signed-in account stores the band too, so personal features (and, for minors, consent) follow it.
    if (status === 'signedIn' && profile) { try { await updateProfile({ ageBand: profileAgeBand(band), ...(onboarding?.name ? { displayName: onboarding.name } : {}) }); } catch { /* Keep going; Profile can correct it. */ } }
    setBusy(false);
    router.push(isUnder18(band) ? '/onboarding/consent' : '/gunometer/intro');
  };
  return <FlowFrame><Screen place="none" scroll={false} footer={<BottomActions><Button label="Continue" disabled={!band || busy} onPress={next} /></BottomActions>}>
    <FocusHeader left="back" />
    <FlowTitle title="How old are you?" body="This helps us offer content relevant to your stage of life. If you are under 18, we will seek consent from your parent or guardian." />
    <View style={styles.grid}><ChoiceGrid choices={ONBOARDING_AGE_BANDS} columns={2} center value={band} onChange={value => setBand(value as OnboardingAgeBand)} accessibilityLabel="Your age" /></View>
    <View style={styles.hint}><Hint icon="shieldSafe">Only an age band, never your birthday. You can change it in Profile.</Hint></View>
  </Screen></FlowFrame>;
}
const styles = StyleSheet.create({ grid: { paddingTop: S.gutter + S.xs, paddingHorizontal: flowGutter }, hint: { paddingTop: S.gutter - S.xxs, paddingHorizontal: flowGutter } });
