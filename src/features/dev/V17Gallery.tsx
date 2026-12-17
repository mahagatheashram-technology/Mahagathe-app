import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import {
  Badge, BottomActions, Button, Card, CardRows, Chip, DateTile, DetailHeader, Emblem,
  FactRow, FeatureBlock, FocusHeader, HallBackground, HeroHeader, Input, LampRing,
  ListRow, MoreLink, NumDot, Option, OptionGrid, PlaceHalo, Screen, SectionTitle,
  Sheet, SheetContent, Skeleton, Slot, Stepper, T, TabBar, TabHeader, Tick, TimePill, Toggle, Wordmark,
  type TabName, type TVariant,
} from '@/components/ui/v17';
import { ThemeSurface, useTheme } from '@/theme/ThemeProvider';
import { v17Hall, v17Radii as R, v17Size as Z, v17Space as S, type Place } from '@/theme/tokens';

const noop = () => {};
const typeSamples: [TVariant, string][] = [
  ['display', 'Display'], ['title', 'Page title'], ['section', 'Section and card title'],
  ['quote', '“Venerable Mahamuni’s word”'], ['lead', 'Lead text · 18'], ['body', 'Body text · 16'],
  ['item', 'List item title · 16'], ['meta', 'Meta and supporting text · 14'],
  ['caption', 'Caption · 12.5'], ['eyebrow', 'Eyebrow · 12.5'],
  ['reading', '[Reading text · 18 / 1.72]'], ['devanagari', 'आदि'],
];
function Stack({ children }: { children: ReactNode }) { return <View style={styles.stack}>{children}</View>; }
function Inline({ children }: { children: ReactNode }) { return <View style={styles.inline}>{children}</View>; }
export default function V17Gallery() {
  const theme = useTheme();
  const [option, setOption] = useState('selected'); const [chip, setChip] = useState(true);
  const [enabled, setEnabled] = useState(true); const [people, setPeople] = useState(2);
  const [lamps, setLamps] = useState(10); const [sheet, setSheet] = useState(false);
  const [tab, setTab] = useState<TabName>('Home');
  const [action, setAction] = useState('Tap an action to try it.');
  return <Screen place="home" scroll>
    <Stack>
      <T variant="eyebrow">v17 · Foundation gallery</T>
      <Inline><Chip label="Light" selected={theme.appearance === 'light'} onPress={() => theme.setAppearance('light')} /><Chip label="Dark" selected={theme.appearance === 'dark'} onPress={() => theme.setAppearance('dark')} /><Chip label="Phone" selected={theme.appearance === 'system'} onPress={() => theme.setAppearance('system')} /></Inline>
      <T variant="meta" accessibilityLiveRegion="polite">Appearance: {theme.appearance} · {theme.mode}</T>
    </Stack>
    <TabHeader title="One Mahagathe frame" meta="Theme and shared parts" onProfile={() => setAction('Your profile pill was pressed.')} />
    <SectionTitle>Type scale</SectionTitle>
    <Stack><Card>{typeSamples.map(([variant, text]) => <View key={variant} style={[styles.typeSample, { borderBottomColor: theme.colors.hairline }]}><T variant={variant}>{text}</T></View>)}</Card></Stack>
    <SectionTitle>Buttons</SectionTitle>
    <Stack>
      <Button label="Primary · L 52pt" icon="play" onPress={() => setAction('Primary action pressed.')} />
      <Button label="Secondary · L 52pt" kind="secondary" onPress={() => setAction('Secondary action pressed.')} />
      <Inline><Button label="Small · 44pt" kind="secondary" size="small" onPress={() => setAction('Small action pressed.')} /><Button label="Text · 44pt" kind="tertiary" size="small" onPress={() => setAction('Text action pressed.')} /><MoreLink onPress={() => setAction('See more pressed.')} /></Inline>
      <FeatureBlock><Button label="On red: white" onFeature onPress={() => setAction('Feature action pressed.')} /></FeatureBlock>
      <Button label="Disabled" disabled /><T variant="caption" accessibilityLiveRegion="polite">{action}</T>
    </Stack>
    <SectionTitle>Controls</SectionTitle>
    <Stack>
      <OptionGrid options={[{ value: 'selected', label: 'Selected' }, { value: 'option', label: 'Option' }]} value={option} onChange={setOption} />
      <Option label="Full-width option" selected={option === 'full'} onPress={() => setOption('full')} />
      <Inline><Chip label="Chip" selected={chip} onPress={() => setChip(!chip)} /><Chip label="Chip" selected={!chip} onPress={() => setChip(!chip)} /></Inline>
      <Input label="Default input" placeholder="Input · 52pt" />
      <Input label="Focus state" placeholder="Focused border" state="focus" />
      <Input label="Locked input" value="[Verified number]" state="locked" right={<Inline><Icon name="check" size={Z.smallIcon} color={theme.place('sangha').accent} /><T variant="meta" color={theme.place('sangha').accent}>Verified</T></Inline>} />
      <Input label="Optional note" multiline placeholder="Food needs, access, a question" />
      <Inline><Toggle value={enabled} onValueChange={setEnabled} accessibilityLabel="Daily practice reminder" /><Toggle value={!enabled} onValueChange={value => setEnabled(!value)} accessibilityLabel="Word reminder" /><TimePill onPress={() => setAction('Time pill pressed.')}>6:00 AM</TimePill><TimePill disabled>7:00 AM</TimePill></Inline>
      <Stepper value={people} onChange={setPeople} min={1} max={9} />
      <Inline><DateTile month="Dec" day={20} weekday="Sun" /><Tick /><Badge /><Badge kind="alert" /><NumDot>{1}</NumDot><NumDot filled={false}>{2}</NumDot></Inline>
      <Slot label="[content to come]" /><Skeleton /><Skeleton width="65%" /><Skeleton width="40%" height={Z.touch} />
    </Stack>
    <SectionTitle link="see more" onPress={() => setAction('Section link pressed.')}>Lists and cards</SectionTitle>
    <Stack>
      <CardRows>
        <ListRow title="List row · 60pt" meta="Icon, title, meta, chevron" icon="bell" onPress={() => setAction('List row pressed.')} />
        <ListRow title="With a Devanagari mark" meta="Terracotta marks only" mark="आदि" onPress={() => setAction('Marked row pressed.')} />
        <ListRow title="With a custom lead" meta="An emblem in the lead slot" lead={<Emblem size={Z.tick} />} right="none" />
        <ListRow title="Reminder" meta="Custom right control" icon="bell" right={<Toggle value={enabled} onValueChange={setEnabled} accessibilityLabel="Row reminder" />} />
      </CardRows>
      <Card><T variant="section">Card · radius 20</T><T variant="meta">1pt hairline · padding 16</T></Card>
      <CardRows><FactRow icon="pin" title="Mahagathe Ashram" body="[Location details]" /><FactRow icon="clock" title="Time" body="[Time details]" /></CardRows>
    </Stack>
    <SectionTitle>Lamps</SectionTitle>
    <Stack><View style={styles.centred}><LampRing lit={lamps} fresh={lamps ? lamps - 1 : undefined} /><MoreLink onPress={() => setLamps(n => n >= 40 ? 0 : n + 1)}>Light the next lamp</MoreLink></View>
      <Inline><LampRing lit={0} size={Z.row} count={false} /><LampRing lit={40} size={Z.row} count={false} /><LampRing lit={10} size={Z.row * 2} caption="" /></Inline>
      <FeatureBlock><Inline><LampRing lit={lamps} size={Z.row * 2} onFeature caption="" /><View style={{ flex: 1 }}><T variant="section">[Today’s practice]</T><Slot label="length" /></View></Inline><Button onFeature label="Begin today’s practice" icon="play" onPress={() => setLamps(n => Math.min(40, n + 1))} /></FeatureBlock>
    </Stack>
    <SectionTitle>Headers</SectionTitle>
    <Stack>
      <Card padded={false} style={styles.headerCard}><TabHeader title="Tab title" onProfile={noop} /></Card>
      <Card padded={false} style={styles.headerCard}><DetailHeader onBack={noop} /></Card>
      <Card padded={false} style={styles.headerCard}><DetailHeader backLabel="Wisdom" onBack={noop} right={<Button label="Save" kind="tertiary" size="small" icon="save" onPress={() => setAction('Save pressed.')} />} /></Card>
      <Card padded={false} style={styles.headerCard}><FocusHeader onBack={noop} /></Card>
      <Card padded={false} style={styles.headerCard}><FocusHeader left="back" onBack={noop} right={<Button label="Skip" kind="tertiary" size="small" onPress={() => setAction('Skip pressed.')} />} subLabel="Optional sub-label" /></Card>
      <Card padded={false} style={{ overflow: 'hidden' }}><HeroHeader source={require('../../../assets/photos/abhyudaya-elders.jpg')} onBack={noop} /></Card>
      <Inline><Emblem /><Wordmark /></Inline>
    </Stack>
    <SectionTitle>Place lights</SectionTitle>
    <Stack>{(['home', 'practice', 'wisdom', 'sangha', 'none'] as Place[]).map(place => <View key={place} style={[styles.haloTile, { backgroundColor: theme.colors.ground, borderColor: theme.colors.hairline }]}>
      <PlaceHalo place={place} /><View style={styles.haloCopy}><T variant="section">{place === 'none' ? 'Profile · no halo' : place[0].toUpperCase() + place.slice(1)}</T><T variant="caption" color={theme.place(place).accent}>Quiet accent</T><Inline><DateTile place={place} month="Dec" day={20} weekday="Sun" /><Tick place={place} /><NumDot place={place}>{1}</NumDot></Inline></View>
    </View>)}</Stack>
    <SectionTitle>Player hall</SectionTitle>
    <Stack><ThemeSurface tone="hall"><View style={styles.hall}><HallBackground /><FocusHeader onBack={noop} subLabel="[Today’s practice]" /><View style={styles.hallCopy}><Icon name="lampi" size={Z.badge} color={v17Hall.lamp} /><T variant="title">[Practice title]</T><T variant="meta">The same hall in light and dark.</T><Button label="On indigo: white" onFeature icon="play" onPress={() => setAction('Player action pressed.')} /></View></View></ThemeSurface></Stack>
    <SectionTitle>Sheet and bottom actions</SectionTitle>
    <Stack><Button label="Open bottom sheet" kind="secondary" onPress={() => setSheet(true)} /><View style={{ borderRadius: R.sheet, overflow: 'hidden', borderWidth: Z.border, borderColor: theme.colors.hairline }}><SheetContent title="Sheet · radius 22"><T variant="body">20pt sides · 34pt bottom · 40×5 grabber</T><Slot label="[Sheet content]" /></SheetContent></View></Stack>
    <BottomActions note="Optional supporting note"><Button label="Primary action" onPress={() => setAction('Bottom action pressed.')} /><Button label="Secondary action" kind="secondary" onPress={() => setAction('Bottom secondary pressed.')} /></BottomActions>
    <TabBar active={tab} onSelect={setTab} />
    <Sheet visible={sheet} onClose={() => setSheet(false)} title="A v17 sheet"><T variant="body">Tap outside, press Back, or close below.</T><Input label="A sheet input" placeholder="[Your note]" /><Button label="Close" onPress={() => setSheet(false)} /></Sheet>
  </Screen>;
}
const styles = StyleSheet.create({
  stack: { marginHorizontal: S.gutter, gap: S.cardGap }, inline: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: S.md },
  typeSample: { paddingVertical: S.sm, borderBottomWidth: Z.border }, centred: { alignItems: 'center', gap: S.cardGap },
  headerCard: { paddingVertical: S.cardPad }, haloTile: { minHeight: Z.galleryHalo, borderRadius: R.card, overflow: 'hidden', borderWidth: Z.border },
  haloCopy: { padding: S.cardPad, gap: S.md }, hall: { minHeight: Z.galleryHall, borderRadius: R.card, overflow: 'hidden', paddingVertical: S.cardPad, gap: S.sectionTop },
  hallCopy: { paddingHorizontal: S.gutter, alignItems: 'center', gap: S.cardGap },
});
