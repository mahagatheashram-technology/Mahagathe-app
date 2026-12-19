import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { BottomActions, Button, FocusHeader, Screen, T } from '@/components/ui/v17';
import { mergeGuest, useMergeOffer, type MergeChoice } from '@/data';
import { FlowTitle } from '@/features/onboarding/Flow';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Area, v17Radii as R, v17Size as Z, v17Space as S } from '@/theme/tokens';
import { useFinishSignIn } from './useSignInNav';

/** When this phone and the account both have lamps, the person picks which Mandala to keep. */
export default function MergeScreen() {
  const { colors } = useTheme(); const offer = useMergeOffer(); const { then } = useLocalSearchParams<{ then?: string }>();
  const finish = useFinishSignIn(then);
  const [choice, setChoice] = useState<MergeChoice>('account'); const [busy, setBusy] = useState(false);
  const keep = async () => { if (busy) return; setBusy(true); try { await mergeGuest(choice); finish(); } finally { setBusy(false); } };
  const options: { value: MergeChoice; title: string; meta: string }[] = [
    { value: 'account', title: `Your account · ${offer.account.lamps} lamps`, meta: `Last practised ${offer.account.lastPractised}` },
    { value: 'guest', title: `This phone · ${offer.guest.lamps} lamps`, meta: 'Practised as a guest' },
  ];
  return <Screen place="none" scroll={false} footer={<BottomActions><Button label={`Keep ${choice === 'account' ? offer.account.lamps : offer.guest.lamps} lamps`} disabled={busy} onPress={keep} /></BottomActions>}>
    <FocusHeader left="none" />
    <FlowTitle title={offer.name ? `Welcome back, ${offer.name}` : 'Welcome back'} body="This account already has lamps. Which Mandala should we keep?" />
    <View accessibilityRole="radiogroup" accessibilityLabel="Which Mandala to keep" style={styles.list}>
      {options.map(option => {
        const on = option.value === choice;
        return <Pressable key={option.value} accessibilityRole="radio" accessibilityLabel={`${option.title}. ${option.meta}`} accessibilityState={{ selected: on, checked: on }} aria-checked={on} onPress={() => setChoice(option.value)}
          style={[styles.card, { backgroundColor: colors.card, borderColor: on ? colors.text : colors.hairline, borderWidth: on ? Z.focusBorder : Z.border }]}>
          <View style={{ flex: 1 }}><T variant="item">{option.title}</T><T variant="meta">{option.meta}</T></View>
          <View style={[styles.radio, on ? { backgroundColor: colors.selFill } : { borderWidth: Z.controlBorder, borderColor: colors.faint }]}>
            {on ? <Icon name="check" size={Z.smallIcon} color={colors.selText} strokeWidth={2.4} /> : null}
          </View>
        </Pressable>;
      })}
    </View>
    <T variant="meta" style={styles.note}>Your guna and saved words from this phone are added either way.</T>
  </Screen>;
}
const styles = StyleSheet.create({
  list: { gap: S.cardGap, paddingTop: S.gutter + S.xxs, paddingHorizontal: S.gutter },
  card: { borderRadius: R.card, padding: S.cardPad, flexDirection: 'row', alignItems: 'center', gap: S.input, minHeight: Z.row },
  radio: { width: v17Area.mergeRadio, height: v17Area.mergeRadio, borderRadius: R.pill, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  note: { paddingTop: S.input, paddingHorizontal: S.gutter + S.xs },
});
