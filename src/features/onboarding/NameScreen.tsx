import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BottomActions, Button, FocusHeader, Input, Screen } from '@/components/ui/v17';
import { useOnboarding } from '@/data';
import { v17Space as S } from '@/theme/tokens';
import { FlowFrame, FlowTitle, Hint, flowGutter } from './Flow';

/** Optional. Only for greeting the person in the app. */
export default function NameScreen() {
  const router = useRouter(); const onboarding = useOnboarding();
  const [name, setName] = useState(onboarding?.name ?? '');
  const go = (save: boolean) => { if (save) onboarding?.setName(name); router.push('/onboarding/age'); };
  return <FlowFrame><Screen place="none" scroll={false} footer={<BottomActions><Button label="Continue" onPress={() => go(true)} /></BottomActions>}>
    <FocusHeader left="back" right={<Button label="Skip" kind="tertiary" size="small" onPress={() => go(false)} />} />
    <FlowTitle title="What should we call you?" body="Only for greeting you in the app." />
    <View style={styles.field}>
      <Input label="Your name" value={name} onChangeText={setName} autoFocus maxLength={40} autoCapitalize="words" autoComplete="given-name" textContentType="givenName" returnKeyType="done" onSubmitEditing={() => go(true)} />
      <View style={{ marginTop: S.header + S.xxs }}>
        <Hint icon="infoDot">No account needed to look around. We ask you to sign in only when it is needed, like saving a teaching or registering for a programme.</Hint>
      </View>
    </View>
  </Screen></FlowFrame>;
}
const styles = StyleSheet.create({ field: { paddingTop: S.sectionTop - S.xs, paddingHorizontal: flowGutter } });
