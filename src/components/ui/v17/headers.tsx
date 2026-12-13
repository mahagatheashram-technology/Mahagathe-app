import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { ImageBackground, Pressable, StyleSheet, View, type ImageSourcePropType } from 'react-native';

import { Icon, type IconName } from '../Icon';
import { ImageSlot } from './ImageSlot';
import { Emblem, Wordmark } from './brand';
import { T } from './Text';
import { useAvatarInitial } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Radii as R, v17Size as Z, v17Space as S } from '@/theme/tokens';

function useBack(onBack?: () => void) {
  const router = useRouter();
  return onBack ?? (() => router.canGoBack() ? router.back() : router.replace('/'));
}
export function BackPill({ label = 'Back', onBack, onPhoto = false }: { label?: string; onBack?: () => void; onPhoto?: boolean }) {
  const { colors } = useTheme(); const back = useBack(onBack);
  const ink = onPhoto ? colors.photoInk : colors.text;
  return <Pressable accessibilityRole="button" accessibilityLabel={label === 'Back' ? label : `Back to ${label}`} onPress={back}
    style={[styles.back, { backgroundColor: onPhoto ? colors.photoPill : colors.fill }]}>
    <Icon name="back" size={Z.headerIcon} color={ink} strokeWidth={2.2} /><T variant="item" color={ink}>{label}</T>
  </Pressable>;
}
/** The avatar letter comes from `useProfileIdentity` (profile name, else the onboarding name); `initial` only overrides it. */
/** `titleAfter` sits beside the title (Home's Samatha info button); `title2` is a second title line ("Sravanthi Bandhu"). */
export function TabHeader({ title, meta, initial, onProfile, titleAfter, title2 }: { title: string; meta?: string; initial?: string; onProfile?: () => void; titleAfter?: ReactNode; title2?: string }) {
  const { colors } = useTheme(); const router = useRouter(); const own = useAvatarInitial(); const letter = (initial ?? own).trim().slice(0, 1);
  return <View>
    <View style={styles.brandRow}>
      <View style={styles.brand}><Emblem size={Z.tabEmblem} /><View style={{ marginTop: S.xxs }}><Wordmark /></View></View>
      <Pressable accessibilityRole="button" accessibilityLabel="Your profile" onPress={onProfile ?? (() => router.push('/profile'))} style={styles.you}>
        <View style={[styles.avatar, { backgroundColor: colors.avatarBg }]}>{letter
          ? <T variant="item" color={colors.avatarFg} style={{ fontFamily: fonts.serifSemibold }}>{letter}</T>
          : <Icon name="person" size={Z.smallIcon} color={colors.avatarFg} strokeWidth={2} />}</View>
      </Pressable>
    </View>
    {meta ? <T variant="meta" style={styles.headerMeta}>{meta}</T> : <View style={{ height: S.input }} />}
    {titleAfter ? <View style={styles.titleRow}><T variant="title">{title}</T>{titleAfter}</View> : <T variant="title" style={styles.title}>{title}</T>}
    {title2 ? <T variant="title" style={styles.title}>{title2}</T> : null}
  </View>;
}
export function DetailHeader({ backLabel = 'Back', onBack, right }: { backLabel?: string; onBack?: () => void; right?: ReactNode }) {
  return <View style={styles.detail}><BackPill label={backLabel} onBack={onBack} /><View style={styles.right}>{right === undefined ? <Emblem /> : right}</View></View>;
}
export function FocusHeader({ left = 'close', onBack, right, subLabel }: { left?: 'close' | 'back' | 'none'; onBack?: () => void; right?: ReactNode; subLabel?: string }) {
  const { colors } = useTheme(); const back = useBack(onBack);
  return <View><View style={styles.focus}>
    <View style={styles.focusSide}>{left !== 'none' ? <Pressable accessibilityRole="button" accessibilityLabel={left === 'close' ? 'Close' : 'Back'} onPress={back} style={[styles.circle, { backgroundColor: colors.fill }]}>
      <Icon name={left === 'close' ? 'close' : 'back'} size={Z.headerIcon} color={colors.text} strokeWidth={2.2} />
    </Pressable> : null}</View>
    <View pointerEvents="none" style={styles.focusCentre}><Emblem /></View>
    <View style={styles.focusSide}><View style={{ alignSelf: 'flex-end' }}>{right}</View></View>
  </View>{subLabel ? <T variant="meta" style={styles.subLabel}>{subLabel}</T> : null}</View>;
}
/** The 220 pt hero. Pass a real `source`, or `slot` (an ImageSlot caption) until the photo exists. */
export function HeroHeader({ source, slot, backLabel = 'Back', onBack, accessibilityLabel = 'Mahagathe Ashram' }: { source?: ImageSourcePropType; slot?: { caption: string; icon?: IconName }; backLabel?: string; onBack?: () => void; accessibilityLabel?: string }) {
  const { colors } = useTheme();
  const controls = <View style={styles.heroControls}><BackPill label={backLabel} onBack={onBack} onPhoto /><View style={[styles.circle, { backgroundColor: colors.photoPill }]}><Emblem size={Z.heroEmblem} /></View></View>;
  if (!source) return <View style={styles.hero}>
    <ImageSlot caption={slot?.caption ?? accessibilityLabel} icon={slot?.icon ?? 'landscape'} place="sangha" radius="none" height={Z.hero} />
    <View style={StyleSheet.absoluteFill}>{controls}</View>
  </View>;
  return <ImageBackground source={source} accessibilityLabel={accessibilityLabel} resizeMode="cover" style={styles.hero}>{controls}</ImageBackground>;
}
const styles = StyleSheet.create({
  brandRow: { paddingHorizontal: S.gutter, minHeight: Z.touch + S.xs, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: S.md },
  brand: { flexDirection: 'row', alignItems: 'center', gap: S.md },
  // PRO-01: the avatar alone (no "You" label); the whole 44 pt circle stays the touch target.
  you: { width: Z.touch, height: Z.touch, alignItems: 'center', justifyContent: 'center', borderRadius: R.pill },
  avatar: { width: Z.avatar, height: Z.avatar, borderRadius: R.pill, justifyContent: 'center', alignItems: 'center' },
  headerMeta: { paddingHorizontal: S.gutter, paddingTop: S.input }, title: { paddingHorizontal: S.gutter },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: S.xs, paddingHorizontal: S.gutter },
  back: { height: Z.touch, paddingLeft: S.md, paddingRight: S.cardPad, borderRadius: R.pill, flexDirection: 'row', alignItems: 'center', gap: S.xs },
  detail: { paddingHorizontal: S.header, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: S.md },
  right: { minHeight: Z.touch, justifyContent: 'center', alignItems: 'flex-end' },
  focus: { paddingHorizontal: S.header, minHeight: Z.touch, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  focusSide: { flex: 1, minHeight: Z.touch, justifyContent: 'center' },
  focusCentre: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, justifyContent: 'center', alignItems: 'center' },
  circle: { width: Z.touch, height: Z.touch, borderRadius: R.pill, alignItems: 'center', justifyContent: 'center' },
  subLabel: { paddingHorizontal: S.gutter, paddingTop: S.sm, textAlign: 'center' },
  hero: { height: Z.hero }, heroControls: { marginTop: Z.large + S.xxs, marginHorizontal: S.header, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
