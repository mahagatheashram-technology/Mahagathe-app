import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Linking, Pressable, Share, StyleSheet, View, type LayoutChangeEvent, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Svg, { Line as SvgLine } from 'react-native-svg';

import { Icon, type IconName } from '@/components/ui/Icon';
import {
  Badge, BottomActions, Button, Card, CardRows, DateTile, FactRow, Input, ListRow, Option, Sheet, Slot, T,
} from '@/components/ui/v17';
import { INDIAN_CITIES, cityTitleCase } from '@/data/indianCities';
import { foldForSearch } from '@/data/search';
import type { ComingUpItem } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Radii as R, v17Sangha as G, v17Size as Z, v17Space as S } from '@/theme/tokens';
import { istDate } from '../format';
import { calendarUrl, mapsUrl } from './format';

type Style = { style?: StyleProp<ViewStyle> };

/** Text with dashed content placeholders in the middle: `['Sun 20 Dec, ', { slot: 'start' }, ' to ', { slot: 'end' }]`. */
export type Part = string | { slot: string };
export function Line({ parts, size, variant = 'meta', style }: { parts: Part[]; size?: number; variant?: 'meta' | 'body'; style?: StyleProp<TextStyle> }) {
  const { colors } = useTheme();
  return <T variant={variant} color={colors.meta} style={[size ? { fontSize: size } : undefined, style]}>{parts.map((part, i) => typeof part === 'string'
    ? part : <Slot key={i} label={part.slot} />)}</T>;
}
/** A fact row whose body mixes text and placeholders. */
export function Fact({ icon, title, parts }: { icon: IconName; title: string; parts: Part[] }) {
  return <FactRow icon={icon} title={title} body={<Line parts={parts} size={Z.smallText} />} />;
}

/** Page title block used below a detail header. `wide` = the 24pt text column the form and Give screens use. */
export function TitleBlock({ title, sub, eyebrow, wide = false, mark, hero = false, style }: Style & {
  title: string; sub?: ReactNode; eyebrow?: string; wide?: boolean; mark?: string; hero?: boolean;
}) {
  const { colors } = useTheme();
  return <View style={[{ paddingHorizontal: wide ? G.copyGutter : S.gutter, paddingTop: wide ? S.header : S.actionTop }, style]}>
    {mark ? <T variant="devanagari" style={hero ? G.markHero : G.mark}>{mark}</T> : null}
    {eyebrow ? <T variant="meta" style={{ fontFamily: fonts.uiSemibold, marginBottom: S.xxs }}>{eyebrow}</T> : null}
    <T variant="title" style={mark ? { marginTop: S.md } : undefined}>{title}</T>
    {typeof sub === 'string' ? <T variant="body" color={colors.meta} style={{ marginTop: S.sm }}>{sub}</T> : sub}
  </View>;
}

export function Field({ label, optional, children, style }: Style & { label: string; optional?: string; children: ReactNode }) {
  const { colors } = useTheme();
  return <View style={style}>
    <T variant="meta" color={colors.text} style={styles.label}>{label}{optional ? <T variant="meta" style={{ fontFamily: fonts.ui }}> {optional}</T> : null}</T>
    {children}
  </View>;
}

/** A 52pt field that opens a sheet of choices (the mocks' dropdown). */
export function SelectField({ value, options, placeholder, title, onChange, style, accessibilityLabel }: Style & {
  value?: string; options: { value: string; label: string }[]; placeholder: string; title: string; onChange: (value: string) => void; accessibilityLabel?: string;
}) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const chosen = options.find(o => o.value === value);
  return <>
    <Pressable accessibilityRole="button" accessibilityLabel={`${accessibilityLabel ?? title}: ${chosen?.label ?? 'not chosen'}`} onPress={() => setOpen(true)}
      style={[styles.select, { backgroundColor: colors.card, borderColor: colors.optionBorder }, style]}>
      <T variant="body" color={chosen ? colors.text : colors.faint}>{chosen?.label ?? placeholder}</T>
      <Icon name="down" size={Z.icon} color={colors.meta} />
    </Pressable>
    <Sheet visible={open} onClose={() => setOpen(false)} title={title}>
      {options.map(o => <Option key={o.value} label={o.label} selected={o.value === value} onPress={() => { onChange(o.value); setOpen(false); }} />)}
    </Sheet>
  </>;
}

/**
 * City, chosen from a searchable list of Indian cities so it is spelt the same for everyone.
 * A town not on the list can still be used; it is saved in Title Case.
 */
export function CityField({ value, onChange }: { value: string; onChange: (city: string) => void }) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const q = foldForSearch(query);
  const matches = (q ? INDIAN_CITIES.filter(([city, state]) => foldForSearch(city).includes(q) || foldForSearch(state).startsWith(q))
    .sort(([a], [b]) => Number(!foldForSearch(a).startsWith(q)) - Number(!foldForSearch(b).startsWith(q))) : INDIAN_CITIES).slice(0, 40);
  const typed = cityTitleCase(query);
  const pick = (city: string) => { onChange(city); setOpen(false); setQuery(''); };
  return <>
    <Pressable accessibilityRole="button" accessibilityLabel={`City: ${value || 'not chosen'}`} onPress={() => setOpen(true)}
      style={[styles.select, { backgroundColor: colors.card, borderColor: colors.optionBorder }]}>
      <T variant="body" color={value ? colors.text : colors.faint}>{value || 'Choose your city'}</T>
      <Icon name="down" size={Z.icon} color={colors.meta} />
    </Pressable>
    <Sheet visible={open} onClose={() => setOpen(false)} title="Your city">
      <Input value={query} onChangeText={setQuery} placeholder="Search cities" autoCapitalize="words" autoCorrect={false} accessibilityLabel="Search cities"
        left={<Icon name="search" size={Z.icon} color={colors.meta} />} />
      <CardRows>
        {matches.map(([city, state]) => <ListRow key={city} title={city} meta={state} right={city === value ? <Icon name="check" size={Z.smallIcon} color={colors.text} /> : 'none'} onPress={() => pick(city)} />)}
        {typed && !matches.length ? <ListRow key="typed" title={`Use “${typed}”`} meta="My town is not on the list" right="none" onPress={() => pick(typed)} /> : null}
      </CardRows>
    </Sheet>
  </>;
}

export function CloseCircle({ onPress, label = 'Close' }: { onPress?: () => void; label?: string }) {
  const { colors } = useTheme(); const router = useRouter();
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress ?? (() => router.canGoBack() ? router.back() : router.replace('/(tabs)/sangha'))}
    style={[styles.circle, { backgroundColor: colors.fill }]}><Icon name="close" size={Z.headerIcon} color={colors.text} strokeWidth={2.2} /></Pressable>;
}

/** Success badge, title and a line below it: the top of every "done" screen. */
export function DoneHead({ title, sub }: { title: string; sub?: ReactNode }) {
  const { colors } = useTheme();
  return <View style={styles.done}>
    <Badge />
    <T variant="title" style={styles.doneTitle}>{title}</T>
    {typeof sub === 'string' ? <T variant="body" color={colors.meta} style={styles.doneSub}>{sub}</T> : sub ? <View style={styles.doneSub}>{sub}</View> : null}
  </View>;
}

/** A line of supporting text with a small icon, as under "Add to calendar". */
export function Note({ icon, children, centered = false }: { icon: IconName; children: string; centered?: boolean }) {
  const { colors } = useTheme();
  return <View style={[styles.note, centered && { justifyContent: 'center' }]}>
    <Icon name={icon} size={Z.icon - 2} color={colors.meta} />
    <T variant="meta" style={{ fontSize: Z.smallText, flexShrink: 1 }}>{children}</T>
  </View>;
}

export function GoingMark() {
  const { colors } = useTheme();
  return <View style={styles.going}><Icon name="check" size={Z.smallIcon} color={colors.text} strokeWidth={2.6} /><T variant="item" color={colors.text} style={{ fontSize: Z.smallText }}>You’re going</T></View>;
}

/** A calendar row: date tile, title, meta, then "You're going" or an "I'm coming" button. */
export function CalRow({ item, onPress, onComing, first }: { item: ComingUpItem; onPress?: () => void; onComing?: () => void; first?: boolean }) {
  const { colors } = useTheme();
  const d = istDate(item.startsAt);
  const copy = <>
    <DateTile month={d.month} day={d.day} weekday={d.weekdayShort} />
    <View style={styles.rowCopy}>
      <T variant="item">{item.title}</T>
      {item.meta ? <T variant="meta">{item.meta}</T> : null}
      {item.going ? <GoingMark /> : null}
    </View>
  </>;
  const border = first ? undefined : { borderTopWidth: Z.border, borderTopColor: colors.hairline };
  const showChevron = !item.going && !onComing;
  const tail = showChevron ? <Icon name="chevronRight" size={Z.smallIcon} color={colors.faint} /> : null;
  if (item.going || showChevron) return <Pressable accessibilityRole="button" accessibilityLabel={`${item.title}, ${d.weekday} ${d.day} ${d.monthLong}${item.going ? ', you’re going' : ''}`}
    onPress={onPress} style={[styles.calRow, border]}>{copy}{tail}</Pressable>;
  return <View style={[styles.calRow, border]}>{copy}<Button size="small" kind="secondary" label="I’m coming" accessibilityLabel={`I’m coming to ${item.title}, ${d.weekday} ${d.day} ${d.monthLong}`} onPress={onComing} /></View>;
}

/** "You're going" sheet for one weekly class: calendar, invite, or cancel. */
export function ClassGoingSheet({ item, onClose, onCancel }: { item: ComingUpItem | null; onClose: () => void; onCancel: (item: ComingUpItem) => void }) {
  const { colors, place } = useTheme();
  const d = item ? istDate(item.startsAt) : null;
  const where = item ? (/^online$/i.test(item.place) ? ', online' : ` at ${item.place}`) : '';
  const line = item && d ? `${d.weekday} ${d.day} ${d.monthLong}, ${item.timeLabel}${where}` : '';
  return <Sheet visible={!!item} onClose={onClose} accessibilityLabel="You’re going">
    {item ? <>
      <View style={styles.sheetHead}>
        <View style={[styles.sheetTick, { backgroundColor: place('sangha').accent }]}><Icon name="check" size={G.hallBadge * .55} color={colors.onAccent} strokeWidth={2.6} /></View>
        <T variant="section">You’re going</T>
      </View>
      <View><T variant="item">{item.title}</T><T variant="body" color={colors.meta}>{line}</T></View>
      <Note icon="bell">We’ll remind you the day before.</Note>
      <View style={styles.sheetActions}>
        <Button icon="calendar" label="Add to calendar" onPress={() => Linking.openURL(calendarUrl({ title: item.title, startsAt: item.startsAt, location: item.place, details: line }))} />
        <Button icon="share" kind="secondary" label="Invite a friend" onPress={() => Share.share({ message: `Join me: ${item.title}, ${line}.` })} />
        <Button kind="tertiary" tone="dim" label="Can’t make it? Cancel, I’m not coming" onPress={() => onCancel(item)} />
      </View>
    </> : null}
  </Sheet>;
}

/** Placeholder map: a quiet grid with a pin. A real map arrives with the venue's address. */
export function MapTile({ label = 'Map of the ashram' }: { label?: string }) {
  const { colors, place } = useTheme();
  const [size, setSize] = useState<{ w: number; h: number }>({ w: 0, h: G.map });
  const onLayout = (e: LayoutChangeEvent) => setSize({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height });
  const xs = Array.from({ length: Math.floor(size.w / G.mapGrid) + 1 }, (_, i) => i * G.mapGrid);
  const ys = Array.from({ length: Math.floor(size.h / G.mapGrid) + 1 }, (_, i) => i * G.mapGrid);
  return <Card padded={false} style={[styles.map, { backgroundColor: colors.fill }]}>
    <View accessibilityRole="image" accessibilityLabel={label} onLayout={onLayout} style={styles.mapFill}>
      <Svg width={size.w} height={size.h} style={StyleSheet.absoluteFill}>
        {xs.map(x => <SvgLine key={`x${x}`} x1={x} x2={x} y1={0} y2={size.h} stroke={colors.hairline} strokeWidth={G.gridLine} opacity={G.gridAlpha} />)}
        {ys.map(y => <SvgLine key={`y${y}`} x1={0} x2={size.w} y1={y} y2={y} stroke={colors.hairline} strokeWidth={G.gridLine} opacity={G.gridAlpha} />)}
      </Svg>
      <Icon name="pin" size={G.thumb / 2 + S.xs} color={place('sangha').accent} />
    </View>
  </Card>;
}

export const openDirections = () => Linking.openURL(mapsUrl('Mahagathe Ashram'));

/** "[city] · Get directions": a placeholder, then an underlined link. */
export function DirectionsLine() {
  const { colors } = useTheme();
  return <View style={styles.line}>
    <Slot label="city" /><T variant="meta" style={{ fontSize: Z.smallText }}> · </T>
    <Pressable accessibilityRole="link" accessibilityLabel="Get directions" hitSlop={S.md} onPress={openDirections}>
      <T variant="meta" color={colors.text} style={{ fontSize: Z.smallText, textDecorationLine: 'underline' }}>Get directions</T>
    </Pressable>
  </View>;
}

/** The stacked buttons and optional note at the foot of a screen. */
export function Foot({ children, note }: { children: ReactNode; note?: string }) {
  return <BottomActions note={note}>{children}</BottomActions>;
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', rowGap: S.xs },
  label: { fontFamily: fonts.uiSemibold, marginBottom: S.sm },
  select: { minHeight: Z.large, borderRadius: R.control, borderWidth: Z.controlBorder, paddingHorizontal: S.input, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: S.md },
  circle: { width: Z.touch, height: Z.touch, borderRadius: R.pill, alignItems: 'center', justifyContent: 'center' },
  done: { paddingTop: S.row, paddingHorizontal: G.copyGutter, alignItems: 'center' },
  doneTitle: { marginTop: S.input, textAlign: 'center' }, doneSub: { marginTop: S.xs, textAlign: 'center', alignItems: 'center' },
  note: { flexDirection: 'row', alignItems: 'flex-start', gap: S.lg },
  going: { minHeight: Z.touch, flexDirection: 'row', alignItems: 'center', gap: S.sm },
  calRow: { paddingVertical: S.input, paddingHorizontal: S.cardPad, flexDirection: 'row', alignItems: 'center', gap: S.input },
  rowCopy: { flex: 1, minWidth: 0 },
  sheetHead: { flexDirection: 'row', alignItems: 'center', gap: S.row },
  sheetTick: { width: G.hallBadge, height: G.hallBadge, borderRadius: R.pill, alignItems: 'center', justifyContent: 'center' },
  sheetActions: { gap: S.actionGap, marginTop: S.md },
  map: { marginHorizontal: S.gutter, marginTop: S.cardGap, height: G.map, overflow: 'hidden' },
  mapFill: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
