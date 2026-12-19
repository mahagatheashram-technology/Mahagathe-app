import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState, type ComponentRef, type ReactNode, type Ref } from 'react';
import { Animated, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewProps, type StyleProp, type ViewStyle } from 'react-native';

import { useScreenInsets } from '../useStatusBarInset';
import { HallBackground, PlaceHalo } from './backgrounds';
import { MoreLink } from './controls';
import { TabBar } from './TabBar';
import { T } from './Text';
import { PlaceSurface, ThemeSurface, useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Hall, v17Radii as R, v17Size as Z, v17Space as S, type Place } from '@/theme/tokens';

export type ScreenProps = {
  children: ReactNode; place?: Place; mode?: 'default' | 'hall'; scroll?: boolean;
  footer?: ReactNode; tabBar?: boolean; contentStyle?: StyleProp<ViewStyle>; scrollProps?: ScrollViewProps;
  /** Hero photos already contain their own status-area spacing. */
  edgeToEdgeTop?: boolean;
  /** Lets a reading screen restore and report its scroll position. */
  scrollRef?: Ref<ComponentRef<typeof ScrollView>>;
};
export function Screen({ mode = 'default', ...props }: ScreenProps) {
  return mode === 'hall' ? <ThemeSurface tone="hall"><ScreenBody {...props} hall /></ThemeSurface>
    : <PlaceSurface place={props.place ?? 'none'}><ScreenBody {...props} /></PlaceSurface>;
}
/** A ground-coloured strip over the status area, faded in once content scrolls so it never slides under the clock. */
function StatusBackdrop({ height, visible }: { height: number; visible: boolean }) {
  const { colors } = useTheme();
  const [opacity] = useState(() => new Animated.Value(0));
  useEffect(() => { Animated.timing(opacity, { toValue: visible ? 1 : 0, duration: Z.statusFade, useNativeDriver: Platform.OS !== 'web' }).start(); }, [visible, opacity]);
  if (height <= 0) return null;
  return <Animated.View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.statusBackdrop, { height, opacity, backgroundColor: colors.ground }]} />;
}
function ScreenBody({ children, place = 'none', scroll = true, footer, tabBar = false, contentStyle, scrollProps, edgeToEdgeTop, scrollRef, hall = false }: Omit<ScreenProps, 'mode'> & { hall?: boolean }) {
  const { colors, mode } = useTheme(); const insets = useScreenInsets();
  const [scrolled, setScrolled] = useState(false);
  const userOnScroll = scrollProps?.onScroll;
  const onScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    setScrolled(event.nativeEvent.contentOffset.y > Z.statusScrollAt);
    userOnScroll?.(event);
  }, [userOnScroll]);
  const inner = <>{!hall ? <PlaceHalo place={place} /> : null}<View style={[{ paddingTop: edgeToEdgeTop ? 0 : insets.top, flexGrow: 1 }, contentStyle]}>{children}</View></>;
  // Android draws edge to edge, so the window no longer shrinks for the keyboard: pad here so forms can scroll to
  // every field and the footer button sits above the keys. Tab screens keep the tab bar where it is.
  const Root = tabBar ? View : KeyboardAvoidingView;
  return <Root {...(tabBar ? {} : { behavior: 'padding' as const })} style={[styles.screen, { backgroundColor: hall ? v17Hall.ground : colors.ground }]}>
    <StatusBar style={hall || mode === 'dark' ? 'light' : 'dark'} />
    {hall ? <HallBackground /> : null}
    {scroll ? <ScrollView ref={scrollRef} {...scrollProps} onScroll={onScroll} scrollEventThrottle={scrollProps?.scrollEventThrottle ?? 16} keyboardShouldPersistTaps={scrollProps?.keyboardShouldPersistTaps ?? 'handled'} showsVerticalScrollIndicator={false} style={styles.screen}
      contentContainerStyle={{ flexGrow: 1, paddingBottom: !footer && !tabBar ? insets.bottom : 0 }}>{inner}</ScrollView>
      : <View style={styles.screen}>{inner}</View>}
    {scroll && !hall ? <StatusBackdrop height={insets.top} visible={scrolled} /> : null}
    {footer ? <View style={{ paddingBottom: Math.max(0, insets.bottom - S.actionBottom) }}>{footer}</View> : null}
    {tabBar ? <TabBar /> : null}
  </Root>;
}
export function SectionTitle({ children, link, onPress, style }: { children: string; link?: string; onPress?: () => void; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.section, style]}><T variant="section" style={{ flexShrink: 1 }}>{children}</T>{link ? <MoreLink onPress={onPress}>{link}</MoreLink> : null}</View>;
}
export function BottomActions({ children, note, style }: { children: ReactNode; note?: ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.actions, style]}>{children}{note ? typeof note === 'string' ? <T variant="meta" style={{ textAlign: 'center' }}>{note}</T> : note : null}</View>;
}
/** A paragraph that can hold inline Slots: strings flow word by word, `{ slot }` renders a dashed placeholder. */
export function FlowText({ parts, variant = 'meta', color, style }: { parts: (string | { slot: string } | { strong: string })[]; variant?: 'meta' | 'body'; color?: string; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  return <View style={[styles.flow, style]}>{parts.flatMap((part, i) => typeof part === 'string'
    ? part.split(' ').filter(Boolean).map((word, j) => <T key={`${i}-${j}`} variant={variant} color={color} style={[variant === 'meta' ? { fontSize: Z.smallText } : undefined, j === 0 && i > 0 && /^[.,;:!?]/.test(word) ? { marginLeft: -S.xs } : undefined]}>{word}</T>)
    : 'slot' in part ? [<Slot key={i} label={part.slot} />]
    : [<T key={i} variant={variant} color={colors.text} style={{ fontFamily: fonts.uiSemibold, fontSize: variant === 'meta' ? Z.smallText : undefined }}>{part.strong}</T>])}</View>;
}
export function Slot({ label, style, color }: { label: string; style?: StyleProp<ViewStyle>; color?: string }) {
  const { colors } = useTheme();
  // Release builds (testers and the store) never show a placeholder: what is missing is simply left out.
  if (!__DEV__) return null;
  return <View accessibilityLabel={`Content placeholder: ${label}`} style={[styles.slot, { borderColor: color ?? colors.meta }, style]}><T variant="caption" color={color} style={{ fontFamily: fonts.uiSemibold, fontSize: Z.slotText, lineHeight: Z.slotLineHeight }}>{label}</T></View>;
}
/** The exact v17 sheet surface, also exported for embedded previews. */
export function SheetContent({ children, title, style }: { children: ReactNode; title?: string; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme(); const insets = useScreenInsets();
  return <View style={[styles.sheet, { backgroundColor: colors.ground, paddingBottom: Math.max(S.actionBottom, insets.bottom) }, style]}>
    <View style={[styles.grabber, { backgroundColor: colors.hairline }]} />
    <View style={{ gap: S.cardGap }}>{title ? <T variant="section">{title}</T> : null}{children}</View>
  </View>;
}
export function Sheet({ visible, onClose, title, children, accessibilityLabel, scrollable = true }: { visible: boolean; onClose: () => void; title?: string; children: ReactNode; accessibilityLabel?: string; scrollable?: boolean }) {
  const { colors } = useTheme();
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose} statusBarTranslucent>
    {/* Android draws edge to edge, so the window no longer resizes for the keyboard: pad on both platforms. */}
    <KeyboardAvoidingView behavior="padding" style={styles.modal}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close sheet" onPress={onClose} style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim }]} />
      <View accessibilityViewIsModal onAccessibilityEscape={onClose} accessibilityLabel={accessibilityLabel ?? title} style={styles.sheetLimit}>
        {scrollable ? <ScrollView bounces={false} keyboardShouldPersistTaps="handled"><SheetContent title={title}>{children}</SheetContent></ScrollView> : <SheetContent title={title}>{children}</SheetContent>}
      </View>
    </KeyboardAvoidingView>
  </Modal>;
}
const styles = StyleSheet.create({
  screen: { flex: 1 },
  statusBackdrop: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 1 },
  section: { marginTop: S.sectionTop, marginHorizontal: S.gutter, marginBottom: S.actionGap, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: S.cardGap },
  actions: { paddingTop: S.actionTop, paddingHorizontal: S.gutter, paddingBottom: S.actionBottom, gap: S.actionGap },
  flow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: S.xs },
  slot: { borderWidth: Z.controlBorder, borderStyle: 'dashed', borderRadius: R.slot, paddingHorizontal: S.slot, alignSelf: 'flex-start', opacity: Z.pressedOpacity },
  modal: { flex: 1, justifyContent: 'flex-end' }, sheetLimit: { maxHeight: Z.sheetMaxHeight },
  sheet: { borderTopLeftRadius: R.sheet, borderTopRightRadius: R.sheet, paddingTop: S.sheetTop, paddingHorizontal: S.gutter },
  grabber: { width: Z.grabberWidth, height: Z.grabberHeight, borderRadius: R.grabber, alignSelf: 'center', marginBottom: S.grabberBottom },
});
