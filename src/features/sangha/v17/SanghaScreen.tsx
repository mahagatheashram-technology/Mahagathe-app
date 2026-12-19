import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/ui/Icon';
import { Button, Card, CardRows, DateTile, ImageSlot, ListRow, Screen, SectionTitle, Sheet, Skeleton, T, TabHeader } from '@/components/ui/v17';
import {
  photos, sevaCovers, useComingUp, useNextGathering, useProgrammes, useVibhagas, type Vibhaga,
} from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { fonts, v17Area, v17Radii as R, v17Sangha as G, v17Size as Z, v17Space as S } from '@/theme/tokens';
import { istDate, plainTime } from '../format';
import { audience } from './format';
import { openWhatsAppGroup } from '../whatsappGroup';
import { CalRow } from './parts';

/**
 * Sangha (green): the community WhatsApp group, actual upcoming gatherings (hidden when there are none, S42.04),
 * programmes, seva and giving. Gatherings are informational: no registration or RSVP (S-REG).
 */
export function SanghaScreen() {
  const router = useRouter();
  const { colors, place } = useTheme();
  const next = useNextGathering();
  const comingUp = useComingUp();
  const programmes = useProgrammes();
  const vibhagas = useVibhagas();
  const [seva, setSeva] = useState<Vibhaga | null>(null);
  const accent = place('sangha').accent;
  const nextDate = next ? istDate(next.startsAt) : null;
  const hasEvents = !!next || comingUp.length > 0;

  return <Screen place="sangha">
    <TabHeader title="Sangha" />
    <T variant="body" color={colors.meta} style={styles.intro}>Grow in understanding through learning, practice and participation in the larger community. Recognise the value of others and contribute to a caring and compassionate environment.</T>
    <Button label="Apply to Join the Community" style={styles.apply} accessibilityLabel="Apply to Join the Community, opens WhatsApp" onPress={() => { void openWhatsAppGroup(); }} />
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
        <Button kind="secondary" label="See details" style={styles.cta} onPress={() => router.push({ pathname: '/event/[id]', params: { id: next.id } })} />
      </Card>
    ) : null}

    {hasEvents && comingUp.length ? <>
      <SectionTitle link="Full calendar" onPress={() => router.push('/events')}>Coming up</SectionTitle>
      <View style={styles.gutter}>
        <CardRows>
          {comingUp.map(item => <CalRow key={item.id} item={item}
            onPress={item.eventId ? () => router.push({ pathname: '/event/[id]', params: { id: item.eventId! } }) : undefined} />)}
        </CardRows>
      </View>
    </> : null}

    <SectionTitle>Programmes</SectionTitle>
    <View style={styles.gutter}>
      <CardRows>{programmes.map(p => <ListRow key={p.id} title={p.name} meta={p.line} mark={p.mark}
        onPress={() => router.push({ pathname: '/programme/[id]', params: { id: p.id } })} />)}</CardRows>
    </View>

    <SectionTitle>Our seva</SectionTitle>
    <T variant="meta" style={styles.sevaIntro}>Eight programmes of care in action.</T>
    <View style={styles.sevaGrid}>
      {(vibhagas ?? []).map(v => <Pressable key={v.id} accessibilityRole="button" accessibilityLabel={`${v.name}, ${v.tagline}. How to help`} onPress={() => setSeva(v)} style={styles.sevaCell}>
        <Card padded={false} style={styles.sevaCard}>
          {sevaCovers[v.id] ?? (v.photo && photos[v.photo]) ? <Image source={sevaCovers[v.id] ?? photos[v.photo!]} accessibilityIgnoresInvertColors resizeMode="cover" style={styles.sevaPhoto} />
            : <View style={[styles.sevaPhoto, { backgroundColor: place('sangha').soft }]} />}
          <View style={styles.sevaBody}>
            <T variant="item">{v.name}</T>
            <T variant="meta">{v.tagline}</T>
            <View style={styles.help}><T variant="caption" color={colors.text} style={{ fontFamily: fonts.uiSemibold }}>How to help</T><Icon name="chevronRight" size={S.header - 2} color={colors.text} strokeWidth={2.4} /></View>
          </View>
        </Card>
      </Pressable>)}
    </View>
    <View style={styles.give}>
      <CardRows><ListRow icon="gift" title="Give dāna" meta="Support the seva with a one-time contribution." onPress={() => router.push('/give')} /></CardRows>
    </View>

    <Sheet visible={!!seva} onClose={() => setSeva(null)} title={seva?.name}>
      {seva ? <>
        <T variant="item">{seva.tagline}</T>
        <T variant="body">{seva.about}</T>
        {seva.contribution ? <><T variant="item">Our contribution</T><T variant="body">{seva.contribution}</T></> : null}
        {/* R2-SEV-01: no Vibhāga label on the initiative cards or this detail. Impact figures per programme: still with the team. */}
        <Button label="Register to volunteer" onPress={() => { setSeva(null); void openWhatsAppGroup(); }} />
        <T variant="meta" style={styles.volunteerNote}>Opens our sevaks’ WhatsApp group.</T>
        <Button kind="secondary" label="Donate" onPress={() => { const id = seva.id; setSeva(null); router.push({ pathname: '/give', params: { purpose: id } }); }} />
        <Button kind="tertiary" label="Close" onPress={() => setSeva(null)} />
      </> : null}
    </Sheet>
  </Screen>;
}

const styles = StyleSheet.create({
  card: { marginHorizontal: S.gutter, marginTop: S.header },
  next: { flexDirection: 'row', alignItems: 'flex-start', gap: S.input }, flex: { flex: 1, minWidth: 0 },
  nextPhoto: { height: G.cardPhoto, width: '100%', borderRadius: R.control, marginBottom: S.input }, nextPhotoSlot: { marginBottom: S.input },
  cta: { marginTop: S.input }, apply: { marginHorizontal: S.gutter, marginTop: S.input }, skeletonGap: { marginTop: S.md },
  gutter: { marginHorizontal: S.gutter }, intro: { marginHorizontal: S.gutter, marginTop: S.sm },
  sevaIntro: { marginHorizontal: S.gutter, marginTop: -S.xs, marginBottom: S.row },
  sevaGrid: { marginHorizontal: S.gutter, flexDirection: 'row', flexWrap: 'wrap', gap: S.cardGap },
  sevaCell: { width: '47.5%', flexGrow: 1 }, sevaCard: { overflow: 'hidden', flex: 1 },
  sevaPhoto: { height: G.cardPhoto, width: '100%' }, sevaBody: { padding: S.row, gap: S.xxs },
  volunteerNote: { textAlign: 'center' },
  help: { marginTop: S.sm, flexDirection: 'row', alignItems: 'center', gap: S.xxs },
  give: { marginHorizontal: S.gutter, marginTop: S.row, marginBottom: S.sectionTop - S.xs },
});
