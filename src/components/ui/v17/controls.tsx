import { useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native';

import { Icon, type IconName } from '../Icon';
import { T } from './Text';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Area, v17Radii as R, v17Size as Z, v17Space as S, v17Type, type Place } from '@/theme/tokens';

type Action = { onPress?: () => void; accessibilityLabel?: string; disabled?: boolean };
type Styled = { style?: StyleProp<ViewStyle> };
export type ButtonProps = Action & Styled & {
  children?: ReactNode; label?: string; kind?: 'primary' | 'secondary' | 'tertiary';
  size?: 'large' | 'small'; onFeature?: boolean; icon?: IconName;
  /** Replaces the label text, for labels that carry an inline Slot. Pass `accessibilityLabel` with it. */ content?: ReactNode;
  /** Text and outline ink: 'dim' = meta colour, 'red' = red text (destructive). */
  tone?: 'default' | 'dim' | 'red';
};
export function Button({ children, label, kind = 'primary', size = 'large', onFeature = false, disabled, icon, content, tone = 'default', onPress, accessibilityLabel, style }: ButtonProps) {
  const { colors } = useTheme();
  const primary = kind === 'primary';
  const ink = disabled ? colors.faint : primary ? onFeature ? colors.featureButtonInk : colors.white : tone === 'dim' ? colors.meta : tone === 'red' ? colors.redText : colors.text;
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label ?? (typeof children === 'string' ? children : undefined)}
    accessibilityState={{ disabled: !!disabled }} aria-disabled={!!disabled} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.button, { minHeight: size === 'large' && kind !== 'tertiary' ? Z.large : Z.touch,
      alignSelf: size === 'large' ? 'stretch' : 'flex-start',
      backgroundColor: disabled ? colors.disabled : primary ? onFeature ? colors.featureButton : colors.actionRed : colors.transparent,
      borderColor: kind === 'secondary' ? disabled ? colors.faint : colors.text : colors.transparent,
      borderWidth: kind === 'secondary' ? Z.controlBorder : 0, opacity: pressed ? Z.pressedOpacity : 1 }, style]}>
    {icon ? <Icon name={icon} size={Z.buttonIcon} color={ink} /> : null}
    {/* SAN-02: a long label wraps inside the button instead of running past its edge (narrow phones, large text). */}
    {content ?? <T variant="item" color={ink} style={[styles.label, size === 'small' || kind === 'tertiary' ? { fontSize: Z.smallText } : null]}>{label ?? children}</T>}
  </Pressable>;
}
export function MoreLink({ children = 'see more', onPress, disabled, accessibilityLabel, style, color }: Action & Styled & { children?: string; color?: string }) {
  const { colors } = useTheme();
  return <Pressable accessibilityRole="link" accessibilityLabel={accessibilityLabel ?? children} aria-disabled={!!disabled} disabled={disabled} onPress={onPress} style={[styles.link, style]}>
    <T variant="item" color={color ?? colors.text} style={{ fontSize: Z.smallText, textDecorationLine: 'underline' }}>{children}</T>
  </Pressable>;
}
export type OptionProps = Action & Styled & { label: string; selected?: boolean; wrong?: boolean; dimmed?: boolean;
  /** Grid options (amounts, Yes/No, riddle reveal): centred, with the mark before the label. `centered` is an alias. */ center?: boolean; centered?: boolean };
export function Option({ label, selected = false, wrong = false, dimmed = false, center = false, centered = false, onPress, disabled, accessibilityLabel, style }: OptionProps) {
  const { colors } = useTheme();
  const mid = center || centered;
  const ink = wrong ? colors.redText : selected ? colors.selText : colors.text;
  const mark = wrong ? <Icon name="close" size={Z.smallIcon} color={ink} strokeWidth={2.6} /> : selected ? <Icon name="check" size={Z.smallIcon} color={ink} strokeWidth={2.6} /> : null;
  return <Pressable accessibilityRole="radio" accessibilityLabel={accessibilityLabel ?? label} accessibilityState={{ selected, checked: selected || wrong, disabled: !!disabled }} aria-checked={selected || wrong} aria-disabled={!!disabled}
    onPress={onPress} disabled={disabled} style={[styles.option, mid && styles.optionCentred, { backgroundColor: selected ? colors.selFill : colors.card, borderColor: wrong ? colors.redText : selected ? colors.selBorder : colors.optionBorder, borderWidth: selected ? colors.selBorderWidth : Z.controlBorder,
      opacity: disabled ? Z.mutedOpacity : dimmed ? v17Area.dimOpacity : 1, justifyContent: mid ? 'center' : 'space-between' }, style]}>
    {mid ? mark : null}
    <T variant="item" color={ink} style={{ flexShrink: 1 }}>{label}</T>
    {mid ? null : mark}
  </Pressable>;
}
export function OptionGrid({ options, value, onChange, columns = 2, centered = false, style, accessibilityLabel = 'Options' }: Styled & {
  options: { value: string; label: string; disabled?: boolean }[]; value?: string; onChange: (value: string) => void; columns?: number; centered?: boolean; accessibilityLabel?: string;
}) {
  const count = Number.isFinite(columns) ? Math.max(1, Math.floor(columns)) : 2;
  return <View accessibilityRole="radiogroup" accessibilityLabel={accessibilityLabel} style={[styles.grid, style]}>
    {Array.from({ length: Math.ceil(options.length / count) }, (_, row) => <View key={row} style={styles.gridRow}>
      {options.slice(row * count, (row + 1) * count).map(option => <Option key={option.value} label={option.label} selected={option.value === value} centered={centered} disabled={option.disabled} onPress={() => onChange(option.value)} style={{ flex: 1 }} />)}
    </View>)}
  </View>;
}
export function Chip({ label, selected, disabled, onPress, accessibilityLabel, style }: OptionProps) {
  const { colors } = useTheme();
  const ink = selected ? colors.selText : colors.text;
  return <Pressable accessibilityRole="checkbox" accessibilityLabel={accessibilityLabel ?? label} accessibilityState={{ checked: !!selected, disabled: !!disabled }} aria-checked={!!selected} aria-disabled={!!disabled} disabled={disabled} onPress={onPress}
    style={[styles.chip, { backgroundColor: selected ? colors.selFill : colors.card, borderColor: selected ? colors.selBorder : colors.optionBorder, borderWidth: selected ? colors.selBorderWidth : Z.controlBorder, opacity: disabled ? Z.mutedOpacity : 1 }, style]}>
    {selected ? <Icon name="check" size={Z.smallIcon} color={ink} /> : null}
    <T variant="item" color={ink} style={{ fontSize: Z.smallText }}>{label}</T>
  </Pressable>;
}
export type InputProps = TextInputProps & { label?: string; state?: 'default' | 'focus' | 'locked'; left?: ReactNode; right?: ReactNode; containerStyle?: StyleProp<ViewStyle> };
export function Input({ label, state = 'default', left, right, containerStyle, style, onFocus, onBlur, multiline, editable, accessibilityLabel, ...props }: InputProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const locked = state === 'locked';
  const active = state === 'focus' || focused;
  return <View style={containerStyle}>
    {label ? <T variant="meta" style={styles.inputLabel}>{label}</T> : null}
    <View style={[styles.input, { minHeight: multiline ? Z.multiline : Z.large, alignItems: multiline ? 'flex-start' : 'center',
      backgroundColor: locked ? colors.fill : colors.card, borderColor: active ? colors.text : colors.optionBorder, borderWidth: active ? Z.focusBorder : Z.controlBorder }]}>
      {left}
      <TextInput {...props} accessibilityLabel={accessibilityLabel ?? label ?? props.placeholder} accessibilityState={{ disabled: locked || editable === false }} aria-disabled={locked || editable === false}
        editable={!locked && editable !== false} multiline={multiline} placeholderTextColor={colors.faint} selectionColor={colors.redText}
        onFocus={event => { setFocused(true); onFocus?.(event); }} onBlur={event => { setFocused(false); onBlur?.(event); }}
        style={[styles.inputText, { color: locked ? colors.meta : colors.text, minHeight: multiline ? Z.multiline - S.row * 2 : Z.touch, textAlignVertical: multiline ? 'top' : 'center' }, style]} />
      {right}
    </View>
  </View>;
}
export function Toggle({ value, onValueChange, accessibilityLabel, disabled = false, style }: Styled & { value: boolean; onValueChange: (value: boolean) => void; accessibilityLabel: string; disabled?: boolean }) {
  const { colors } = useTheme();
  return <Pressable accessibilityRole="switch" accessibilityLabel={accessibilityLabel} accessibilityState={{ checked: value, disabled }} aria-checked={value} aria-disabled={disabled} onPress={() => onValueChange(!value)} disabled={disabled}
    style={[styles.toggleTarget, { opacity: disabled ? Z.mutedOpacity : 1 }, style]}>
    <View style={[styles.toggle, { backgroundColor: value ? colors.toggleOn : colors.toggleOff }]}>
      <View style={[styles.thumb, { backgroundColor: colors.white, shadowColor: colors.shadow, left: value ? Z.toggleWidth - Z.toggleInset - Z.toggleThumb : Z.toggleInset }]} />
    </View>
  </Pressable>;
}
export function TimePill({ children, onPress, disabled = false, accessibilityLabel, style }: Action & Styled & { children: string }) {
  const { colors } = useTheme();
  const content = <View style={[styles.time, { backgroundColor: colors.fill, opacity: disabled ? Z.mutedOpacity : 1 }]}><T variant="meta" color={colors.text} style={{ fontFamily: fonts.uiSemibold }}>{children}</T></View>;
  return onPress ? <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? `Change time, ${children}`} disabled={disabled} accessibilityState={{ disabled }} aria-disabled={disabled} onPress={onPress} style={[styles.timeTarget, style]}>{content}</Pressable> : <View style={style}>{content}</View>;
}
/** A small read-only label in a place's soft colour, e.g. which form a screen is ("Practice · Samatha Meditation"). Never colour alone: the text says it. */
export function Tag({ label, place = 'none', style }: Styled & { label: string; place?: Place }) {
  const theme = useTheme(); const p = theme.place(place);
  return <View accessibilityRole="text" accessibilityLabel={label} style={[styles.tag, { backgroundColor: p.soft }, style]}>
    <T variant="caption" color={p.accent} style={{ fontFamily: fonts.uiSemibold }}>{label}</T>
  </View>;
}
export function DateTile({ month, day, weekday, place = 'sangha', style }: Styled & { month: string; day: string | number; weekday: string; place?: Place }) {
  const theme = useTheme(); const p = theme.place(place);
  return <View accessibilityLabel={`${weekday}, ${month} ${day}`} style={[styles.date, { backgroundColor: p.soft }, style]}>
    <T variant="caption" color={p.accent} style={{ fontFamily: fonts.uiSemibold }}>{month}</T>
    <T accessibilityRole="text" variant="section" color={p.accent} style={{ fontSize: Z.dateNumber, lineHeight: Z.dateNumber * 1.1 }}>{day}</T>
    <T variant="caption" color={p.accent}>{weekday}</T>
  </View>;
}
export function Tick({ place = 'sangha', size = Z.tick, style }: Styled & { place?: Place; size?: number }) {
  const theme = useTheme();
  return <View accessibilityLabel="Selected" style={[styles.round, { width: size, height: size, backgroundColor: theme.place(place).accent }, style]}><Icon name="check" size={size * .55} color={theme.colors.onAccent} strokeWidth={2.6} /></View>;
}
export function Badge({ kind = 'success', place = 'sangha', size = Z.badge, style }: Styled & { kind?: 'success' | 'alert'; place?: Place; size?: number }) {
  const theme = useTheme();
  return <View accessibilityLabel={kind === 'success' ? 'Success' : 'Attention'} style={[styles.round, { width: size, height: size, backgroundColor: kind === 'success' ? theme.place(place).accent : theme.colors.redText }, style]}>
    <Icon name={kind === 'success' ? 'check' : 'info'} size={size * .5} color={theme.colors.onAccent} strokeWidth={2.4} />
  </View>;
}
export function NumDot({ children, place = 'practice', filled = true, style }: Styled & { children: number | string; place?: Place; filled?: boolean }) {
  const theme = useTheme();
  return <View style={[styles.round, { width: Z.tick, height: Z.tick, backgroundColor: filled ? theme.place(place).accent : theme.colors.transparent, borderWidth: filled ? 0 : Z.controlBorder, borderColor: theme.colors.faint }, style]}>
    <T variant="meta" color={filled ? theme.colors.onAccent : theme.colors.meta} style={{ fontFamily: fonts.uiSemibold }}>{children}</T>
  </View>;
}
export function Stepper({ value, onChange, min = 0, max = Infinity, accessibilityLabel = 'People', style }: Styled & { value: number; onChange: (value: number) => void; min?: number; max?: number; accessibilityLabel?: string }) {
  const { colors } = useTheme();
  return <View style={[styles.stepper, style]}>
    {(['minus', 'value', 'plus'] as const).map(part => part === 'value'
      ? <T key={part} accessibilityRole="text" color={colors.text} variant="section" accessibilityLiveRegion="polite" accessibilityLabel={`${accessibilityLabel}: ${value}`} style={styles.stepperValue}>{value}</T>
      : <Pressable key={part} accessibilityRole="button" accessibilityLabel={`${part === 'minus' ? 'Decrease' : 'Increase'} ${accessibilityLabel.toLowerCase()}`} disabled={part === 'minus' ? value <= min : value >= max}
        accessibilityState={{ disabled: part === 'minus' ? value <= min : value >= max }} onPress={() => onChange(Math.min(max, Math.max(min, value + (part === 'minus' ? -1 : 1))))}
        style={[styles.stepperButton, { backgroundColor: colors.card, borderColor: colors.optionBorder }]}><T accessibilityRole="text" variant="body" style={{ fontSize: Z.stepperText, lineHeight: Z.stepperLineHeight }} color={(part === 'minus' ? value <= min : value >= max) ? colors.faint : colors.text}>{part === 'minus' ? '−' : '+'}</T></Pressable>)}
  </View>;
}
export function Skeleton({ width = '100%', height = Z.smallIcon, style }: Styled & { width?: ViewStyle['width']; height?: number }) {
  const { colors } = useTheme();
  return <View accessibilityRole="progressbar" accessibilityLabel="Loading" style={[{ width, height, borderRadius: R.skeleton, backgroundColor: colors.skeleton }, style]} />;
}
/** 44 pt round button in the fill colour: Save, Aa, close. Pass an icon or a short text label (Aa). */
export function CircleButton({ icon, label, accessibilityLabel, onPress, selected, style }: Action & Styled & { icon?: IconName; label?: string; accessibilityLabel: string; selected?: boolean }) {
  const { colors } = useTheme();
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} accessibilityState={selected === undefined ? undefined : { selected }} onPress={onPress}
    style={({ pressed }) => [styles.circleButton, { backgroundColor: colors.fill, opacity: pressed ? Z.pressedOpacity : 1 }, style]}>
    {icon ? <Icon name={icon} size={Z.headerIcon} color={colors.text} strokeWidth={2} /> : <T variant="section" color={colors.text} style={{ fontFamily: fonts.serif, fontSize: Z.smallIcon, lineHeight: Z.smallIcon * 1.2 }}>{label}</T>}
  </Pressable>;
}
/** The 52 pt search field. Static (a button that opens search) when `onPress` is given, otherwise a real input with a Clear button. */
export function SearchBar({ value, onChangeText, onSubmitEditing, onPress, onClear, placeholder = 'Search teachings and stories', autoFocus, style, tint }: Styled & {
  /** Place accent for the search icon. */ tint?: string;
  value?: string; onChangeText?: (text: string) => void; onSubmitEditing?: () => void; onPress?: () => void; onClear?: () => void; placeholder?: string; autoFocus?: boolean;
}) {
  const { colors } = useTheme();
  const body = onPress
    ? <T variant="body" color={colors.faint} style={{ flex: 1 }}>{placeholder}</T>
    : <TextInput accessibilityLabel="Search" value={value} onChangeText={onChangeText} onSubmitEditing={onSubmitEditing} placeholder={placeholder} placeholderTextColor={colors.faint} autoFocus={autoFocus}
        returnKeyType="search" selectionColor={colors.redText} style={[styles.searchText, { color: colors.text }]} />;
  const field = <View accessibilityRole="search" style={[styles.search, { backgroundColor: colors.card, borderColor: colors.optionBorder }, style]}>
    <Icon name="search" size={Z.icon - 2} color={tint ?? colors.faint} />
    {body}
    {!onPress && value ? <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={onClear} hitSlop={S.md} style={styles.searchClear}><Icon name="close" size={Z.smallIcon} color={colors.meta} /></Pressable> : null}
  </View>;
  return onPress ? <Pressable accessibilityRole="search" accessibilityLabel={placeholder} onPress={onPress}>{field}</Pressable> : field;
}
/** Thin step bar (Gunometer): `done` of `total` segments in the place accent, the rest in hairline. */
export function Segments({ done, total, place = 'wisdom', accessibilityLabel, style }: Styled & { done: number; total: number; place?: Place; accessibilityLabel?: string }) {
  const theme = useTheme();
  return <View accessible accessibilityRole="progressbar" accessibilityLabel={accessibilityLabel ?? `${done} of ${total}`} accessibilityValue={{ min: 0, max: total, now: done }} style={[styles.segments, style]}>
    {Array.from({ length: total }, (_, i) => <View key={i} style={[styles.segment, { backgroundColor: i < done ? theme.place(place).accent : theme.colors.hairline }]} />)}
  </View>;
}
const styles = StyleSheet.create({
  segments: { flexDirection: 'row', gap: Z.segmentGap }, segment: { flex: 1, height: Z.segmentHeight, borderRadius: R.grabber },
  label: { flexShrink: 1, textAlign: 'center' },
  button: { borderRadius: R.control, flexDirection: 'row', gap: S.md, alignItems: 'center', justifyContent: 'center', paddingHorizontal: S.cardPad, paddingVertical: S.sm },
  link: { minHeight: Z.touch, justifyContent: 'center', alignSelf: 'flex-start' },
  option: { minHeight: Z.large, paddingHorizontal: S.cardPad, paddingVertical: S.md, borderRadius: R.control, borderWidth: Z.controlBorder, flexDirection: 'row', gap: S.actionGap, alignItems: 'center', justifyContent: 'space-between' },
  optionCentred: { justifyContent: 'center' },
  grid: { gap: S.cardGap }, gridRow: { flexDirection: 'row', gap: S.cardGap },
  chip: { minHeight: Z.touch, borderRadius: R.pill, borderWidth: Z.controlBorder, paddingHorizontal: S.cardPad, gap: S.sm, flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start' },
  inputLabel: { fontFamily: fonts.uiSemibold, marginBottom: S.sm },
  input: { borderRadius: R.control, paddingHorizontal: S.input, flexDirection: 'row', gap: S.md },
  inputText: { ...v17Type.body, flex: 1, minWidth: 0, padding: 0, paddingVertical: S.xs, outlineWidth: 0 },
  toggleTarget: { minWidth: Z.toggleWidth, minHeight: Z.touch, justifyContent: 'center', alignItems: 'center' },
  toggle: { width: Z.toggleWidth, height: Z.toggleHeight, borderRadius: Z.toggleHeight / 2 },
  thumb: { position: 'absolute', top: Z.toggleInset, width: Z.toggleThumb, height: Z.toggleThumb, borderRadius: R.pill, shadowOpacity: .25, shadowRadius: 2, shadowOffset: { width: 0, height: 1 }, elevation: 1 },
  tag: { alignSelf: 'flex-start', paddingHorizontal: S.row, paddingVertical: S.xs, borderRadius: R.time },
  timeTarget: { minHeight: Z.touch, justifyContent: 'center' }, time: { minHeight: Z.avatar, paddingHorizontal: S.row, borderRadius: R.time, justifyContent: 'center', alignSelf: 'flex-start' },
  date: { width: Z.dateWidth, borderRadius: R.control, paddingVertical: S.sm, alignItems: 'center', flexShrink: 0 },
  round: { borderRadius: R.pill, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  stepper: { flexDirection: 'row', gap: S.stepper, alignItems: 'center' },
  stepperButton: { width: Z.large, minHeight: Z.large, borderRadius: R.control, borderWidth: Z.controlBorder, alignItems: 'center', justifyContent: 'center' },
  circleButton: { width: Z.touch, height: Z.touch, borderRadius: R.pill, alignItems: 'center', justifyContent: 'center' },
  search: { minHeight: Z.large, borderRadius: R.control, borderWidth: Z.controlBorder, paddingHorizontal: S.input, flexDirection: 'row', alignItems: 'center', gap: S.lg },
  searchText: { ...v17Type.body, flex: 1, minWidth: 0, padding: 0, minHeight: Z.touch },
  searchClear: { minWidth: Z.touch, minHeight: Z.touch, alignItems: 'center', justifyContent: 'center', marginRight: -S.input + S.sm },
  stepperValue: { minWidth: Z.stepperText, fontSize: Z.stepperText, lineHeight: Z.stepperLineHeight, textAlign: 'center' },
});
