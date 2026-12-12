import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Button, Card, CardRows, DateTile, ImageSlot, ListRow, Screen, SectionTitle, Sheet, Skeleton, Slot, T, TabHeader } from '@/components/ui/v17';
import {
  photos, useClassGoing, useComingUp, useNextGathering, useProgrammes, useVibhagas, type ComingUpItem, type Vibhaga,
} from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Area, v17Radii as R, v17Sangha as G, v17Size as Z, v17Space as S } from '@/theme/tokens';
import { istDate, plainTime } from '../format';
import { audience } from './format';
import { CalRow, ClassGoingSheet } from './parts';
import { useAccountGate } from './useAccountGate';

/** Sangha (green): the next gathering, coming up, programmes, seva and giving. */
export function SanghaScreen() {
  const router = useRouter();
  const { colors, place } = useTheme();
  const next = useNextGathering();
  const comingUp = useComingUp();
  const programmes = useProgrammes();
  const vibhagas = useVibhagas();
  const gate = useAccountGate();
  const going = useClassGoing();
  const [sheet, setSheet] = useState<ComingUpItem | null>(null);
  const [seva, setSeva] = useState<Vibhaga | null>(null);
  const accent = place('sangha').accent;
  const nextDate = next ? istDate(next.startsAt) : null;
  // The sheet keeps showing the item that opened it, even after "I'm coming" flips its row.
  const open = (item: ComingUpItem) => setSheet(item);
  const coming = async (item: ComingUpItem) => { if (!gate()) return; await going.set(item.id, true); open({ ...item, going: true }); };
  const cancel = async (item: ComingUpItem) => { setSheet(null); await going.set(item.id, false); };

  return <Screen place="sangha">
    <TabHeader title="Sangha" />
    <T variant="body" color={colors.meta} style={styles.intro}>Grow in understanding through learning, practice and participation in the larger community. Recognise the value of others and contribute to a caring and compassionate environment.</T>
    {next === undefined ? <Card style={styles.card}>
      <View style={styles.next}>
        <Skeleton width={Z.dateWidth} height={Z.badge} />
        <View style={styles.flex}>
          <Skeleton width="45%" height={v17Area.loadingMeta} /><Skeleton width="85%" height={v17Area.loadingTitle} style={styles.skeletonGap} /><Skeleton width="70%" height={v17Area.loadingMeta} style={styles.skeletonGap} />
        </View>
      </View>
      <Skeleton height={Z.large} style={styles.cta} />
    </Card> : next && nextDate ? (
      <Card style={styles.card}>
        {next.imageKey ? <Image source={photos[next.imageKey]} accessibilityLabel={next.title} accessibilityIgnoresInvertColors resizeMode="cover" style={styles.nextPhoto} />
          : <ImageSlot place="sangha" icon="calEvent" radius="control" height={G.cardPhoto} caption={`Photo · ${next.title}`} style={styles.nextPhotoSlot} />}
        <View style={styles.next}>
          <DateTile month={nextDate.month} day={nextDate.day} weekday={nextDate.weekdayShort} />
          <View style={styles.flex}>
            <T variant="meta" color={accent} style={{ fontFamily: fonts.uiSemibold }}>The next gathering</T>
            <T variant="section">{next.title}</T>
            <T variant="meta">{`${plainTime(next.timeLabel)} at ${next.place}. ${audience(next.eligibility)}`}</T>
          </View>
        </View>
        <Button label="See details and register" style={styles.cta} onPress={() => router.push({ pathname: '/event/[id]', params: { id: next.id } })} />
      </Card>
    ) : null}

    <SectionTitle link="Full calendar" onPress={() => router.push('/events')}>Coming up</SectionTitle>
    <View style={styles.gutter}>
      <CardRows>
        {comingUp.length === 0 ? <ListRow title="Nothing scheduled yet" meta="New gatherings appear here when they are announced." right="none" /> : null}
        {comingUp.map(item => <CalRow key={item.id} item={item}
          onPress={() => item.kind === 'event' && item.eventId ? router.push({ pathname: '/event/[id]', params: { id: item.eventId } }) : open(item)}
          onComing={item.kind === 'class' ? () => coming(item) : undefined} />)}
      </CardRows>
    </View>

    <SectionTitle>Programmes</SectionTitle>
    <View style={styles.gutter}>
      <CardRows>{programmes.map(p => <ListRow key={p.id} title={p.name} meta={p.line} mark={p.mark}
        onPress={() => router.push({ pathname: '/programme/[id]', params: { id: p.id } })} />)}</CardRows>
    </View>

    <SectionTitle>Our seva</SectionTitle>
    <T variant="meta" style={styles.sevaIntro}>Four kinds of service the sangha does each week.</T>
    <View style={styles.sevaGrid}>
      {(vibhagas ?? []).map(v => <Pressable key={v.id} accessibilityRole="button" accessibilityLabel={`${v.name}, ${v.tagline}. How to help`} onPress={() => setSeva(v)} style={styles.sevaCell}>
        <Card padded={false} style={styles.sevaCard}>
          <Image source={photos[v.photo]} accessibilityIgnoresInvertColors resizeMode="cover" style={styles.sevaPhoto} />
          <View style={styles.sevaBody}>
            <T variant="item">{v.name}</T>
            <T variant="meta">{v.tagline}</T>
            <View style={styles.vibhaga}><T variant="caption">Vibhāga:</T><Slot label="vibhāga" /></View>
            <View style={styles.help}><T variant="caption" color={colors.text} style={{ fontFamily: fonts.uiSemibold }}>How to help</T><Icon name="chevronRight" size={S.header - 2} color={colors.text} strokeWidth={2.4} /></View>
          </View>
        </Card>
      </Pressable>)}
    </View>
    <View style={styles.give}>
      <CardRows><ListRow icon="gift" title="Give dāna" meta="Support the seva by UPI, once or every month." onPress={() => router.push('/give')} /></CardRows>
    </View>

    <ClassGoingSheet item={sheet} onClose={() => setSheet(null)} onCancel={cancel} />
    <Sheet visible={!!seva} onClose={() => setSeva(null)} title={seva?.name}>
      {seva ? <>
        <T variant="item">{seva.tagline}</T>
        <T variant="body">{seva.about}</T>
        {seva.contribution ? <><T variant="item">Our contribution</T><T variant="body">{seva.contribution}</T></> : null}
        <View style={styles.vibhaga}><T variant="meta">Vibhāga:</T><Slot label="vibhāga" /></View>
        <Slot label="actual impact, verified figures" />
        <Button label="Donate" onPress={() => { const id = seva.id; setSeva(null); router.push({ pathname: '/give', params: { purpose: id } }); }} />
        <Button kind="secondary" label="Close" onPress={() => setSeva(null)} />
      </> : null}
    </Sheet>
  </Screen>;
}

const styles = StyleSheet.create({
  card: { marginHorizontal: S.gutter, marginTop: S.header },
  next: { flexDirection: 'row', alignItems: 'flex-start', gap: S.input }, flex: { flex: 1, minWidth: 0 },
  nextPhoto: { height: G.cardPhoto, width: '100%', borderRadius: R.control, marginBottom: S.input }, nextPhotoSlot: { marginBottom: S.input },
  cta: { marginTop: S.input }, skeletonGap: { marginTop: S.md },
  gutter: { marginHorizontal: S.gutter }, intro: { marginHorizontal: S.gutter, marginTop: S.sm },
  sevaIntro: { marginHorizontal: S.gutter, marginTop: -S.xs, marginBottom: S.row },
  sevaGrid: { marginHorizontal: S.gutter, flexDirection: 'row', flexWrap: 'wrap', gap: S.cardGap },
  sevaCell: { width: '47.5%', flexGrow: 1 }, sevaCard: { overflow: 'hidden', flex: 1 },
  sevaPhoto: { height: G.cardPhoto, width: '100%' }, sevaBody: { padding: S.row, gap: S.xxs },
  vibhaga: { flexDirection: 'row', alignItems: 'center', gap: S.xs, flexWrap: 'wrap' },
  help: { marginTop: S.sm, flexDirection: 'row', alignItems: 'center', gap: S.xxs },
  give: { marginHorizontal: S.gutter, marginTop: S.row, marginBottom: S.sectionTop - S.xs },
});
