import { useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { ScrollView, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';

import { Gutter, YuvaInvitation, useWisdomBack } from './parts';
import { BottomActions, Button, Card, CircleButton, DetailHeader, Input, Option, Screen, Sheet, T } from '@/components/ui/v17';
import { READING_SIZES, REFLECTION_MAX, openToExplorers, useReflectionNote, useSaveReflectionNote, setReadingSize, useToggleSaved, useEpisode, useIsSaved, useReadingPosition, useReadingSize, useSaveReadingPosition, useSession } from '@/data';
import { v17Space as S, v17Wisdom as W } from '@/theme/tokens';

const SAVE_EVERY_MS = 800;
/** A position this close to the end counts as finished, so the episode reopens at the top. */
const FINISHED = .98;

/** MHB-10 copy (brief §04). */
export const EPISODE_GATE = 'You have explored the first three episodes. Sign in to continue learning from the lives, actions and choices presented in the Mahābhārata.';

/**
 * R2-MHB-02: an optional private note under "To reflect on". Saved per signed-in Bandhu and episode; reading never
 * waits on it. Guests can write, and Save asks them to sign in first.
 */
function ReflectionNotes({ episodeId }: { episodeId: string }) {
  const router = useRouter(); const { canUsePersonalFeatures: member } = useSession();
  const note = useReflectionNote(episodeId); const save = useSaveReflectionNote();
  // null until the Bandhu types, so the saved note shows as soon as it loads.
  const [draft, setDraft] = useState<string | null>(null); const [state, setState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const text = draft ?? note?.text ?? '';
  const changed = text.trim() !== (note?.text ?? '');
  const onSave = async () => {
    if (!member) { router.push({ pathname: '/sign-in', params: { then: `/episode/${episodeId}`, reason: 'reflect' } }); return; }
    setState('saving');
    try { await save(episodeId, text); setState('saved'); } catch { setState('error'); }
  };
  return <View style={styles.notes}>
    <T variant="item">Reflection Notes (Optional)</T>
    <Input multiline value={text} maxLength={REFLECTION_MAX} placeholder="Write your reflections here..." accessibilityLabel="Reflection notes, optional"
      onChangeText={value => { setDraft(value); if (state !== 'saving') setState('idle'); }} />
    <Button kind="secondary" label={state === 'saving' ? 'Saving…' : 'Save Reflection'} disabled={state === 'saving' || (member && !changed)} onPress={() => { void onSave(); }} />
    {state === 'saved' ? <T variant="caption" tone="meta" accessibilityLiveRegion="polite">Saved. Only you can see this.</T>
      : state === 'error' ? <T variant="caption" tone="meta" accessibilityRole="alert">We could not save this. Please try again.</T>
      : member ? null : <T variant="caption" tone="meta">Sign in to keep your reflections. They are private to you.</T>}
  </View>;
}

/** `/episode/[id]`: reading page with Aa (and Save, signed in) in the header, Previous and Next at the foot. Mount with key={id}. */
export function EpisodeScreen({ episodeId }: { episodeId: string }) {
  const router = useRouter(); const back = useWisdomBack(); const { canUsePersonalFeatures: member } = useSession();
  const episode = useEpisode(episodeId);
  // ACC-05: Explorers read the first three episodes; the backend withholds the rest too.
  const locked = !!episode && (episode.locked === true || (!member && !openToExplorers(episode)));
  const toggleSaved = useToggleSaved();
  const saved = useIsSaved('episode', episodeId); const size = useReadingSize(); const [sizeSheet, setSizeSheet] = useState(false);
  const position = useReadingPosition(episodeId); const savePosition = useSaveReadingPosition();
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const progress = useRef(position ?? 0); const dims = useRef({ content: 0, viewport: 0 });
  const restoreTo = useRef(position); const restored = useRef(false); const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flush = useCallback(() => { if (timer.current) clearTimeout(timer.current); timer.current = null; void savePosition(episodeId, progress.current).catch(() => undefined); }, [episodeId, savePosition]);
  // The saved place arrives after the first render in the live build: take it then, and only then count the
  // opening as "last read" (leaving saves the latest place), so an early save never races the saved one.
  const known = position !== undefined;
  useEffect(() => { if (locked || !known) return; flush(); return flush; }, [flush, locked, known]);
  const tryRestore = () => {
    const { content, viewport } = dims.current; const target = restoreTo.current;
    if (restored.current || target === undefined || !content || !viewport) return;
    restored.current = true;
    if (target > 0 && target < FINISHED) scroll.current?.scrollTo({ y: target * Math.max(1, content - viewport), animated: false });
  };
  useEffect(() => {
    if (!known || restoreTo.current !== undefined) return;
    restoreTo.current = position; progress.current = Math.max(progress.current, position ?? 0); tryRestore();
  });
  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent; const room = contentSize.height - layoutMeasurement.height;
    if (room <= 0 || !restored.current) return;
    progress.current = Math.min(1, Math.max(0, contentOffset.y / room));
    if (!timer.current) timer.current = setTimeout(flush, SAVE_EVERY_MS);
  };
  const header = <DetailHeader backLabel={episode?.seasonTitle ?? 'Wisdom'} onBack={back} right={episode && !locked ? <View style={styles.tools}>
    {/* D03: Save is for signed-in readers only. */}
    {member ? <CircleButton icon={saved ? 'savef' : 'save'} accessibilityLabel={saved ? 'Remove from saved' : 'Save episode'} selected={saved} onPress={() => toggleSaved('episode', episode.id)} /> : null}
    <CircleButton label="Aa" accessibilityLabel="Text size" onPress={() => setSizeSheet(true)} />
  </View> : undefined} />;
  if (!episode) return <Screen place="wisdom">{header}<T variant="body" style={styles.pad}>{episode === undefined ? 'Loading…' : 'This episode is not available yet.'}</T></Screen>;
  const go = (id: string | null | undefined) => { if (id) router.replace(`/episode/${id}`); };
  // MHB-03 / MHB-07 / MHB-08: Previous is off on the first episode, Next on the last one available.
  const steps = <BottomActions><View style={styles.steps}>
    <Button kind="secondary" label="Previous Episode" disabled={!episode.previousEpisodeId} onPress={() => go(episode.previousEpisodeId)} style={styles.step} />
    <Button label="Next Episode" disabled={!episode.nextEpisodeId} onPress={() => go(episode.nextEpisodeId)} style={styles.step} />
  </View></BottomActions>;
  if (locked) return <Screen place="wisdom">
    {header}
    <View style={styles.head}>
      <T variant="meta">Episode {episode.number} of {episode.totalInSeason}</T>
      <T variant="title" style={styles.title}>{episode.title}</T>
    </View>
    <Gutter top={S.header}><Card>
      <T variant="body">{EPISODE_GATE}</T>
      <Button label="Sign In to Continue" style={styles.gate} onPress={() => router.push({ pathname: '/sign-in', params: { then: `/episode/${episode.id}`, reason: 'read' } })} />
    </Card></Gutter>
    <View style={{ flexGrow: 1 }} />
    {steps}
  </Screen>;
  const fontSize = W.readingSizes[size];
  return <Screen place="wisdom" scrollRef={scroll} scrollProps={{ onScroll, scrollEventThrottle: 100, onContentSizeChange: (_w, h) => { dims.current.content = h; tryRestore(); }, onLayout: e => { dims.current.viewport = e.nativeEvent.layout.height; tryRestore(); } }}>
    {header}
    {/* R2-MHB-01: no "Illustration · …" placeholder label in episode content. */}
    <View style={styles.head}>
      <T variant="meta">Episode {episode.number} of {episode.totalInSeason}, about {episode.readMinutes} {episode.readMinutes === 1 ? 'minute' : 'minutes'}</T>
      <T variant="title" style={styles.title}>{episode.title}</T>
      <View style={styles.paragraphs}>{episode.paragraphs.map((p, i) => <T key={i} variant="reading" style={{ fontSize, lineHeight: fontSize * W.readingLine }}>{p}</T>)}</View>
      <T variant="caption" style={styles.source}>Retold in our own words from the BORI Critical Edition, with Bibek Debroy’s translation as a reference · {episode.boriRange}</T>
    </View>
    <Gutter top={S.gutter}><Card>
      <T variant="eyebrow">To reflect on</T>
      <T variant="quote" style={styles.reflect}>{episode.reflection}</T>
      <ReflectionNotes episodeId={episode.id} />
    </Card></Gutter>
    <YuvaInvitation />
    <View style={{ flexGrow: 1 }} />
    {steps}
    <Sheet visible={sizeSheet} onClose={() => setSizeSheet(false)} title="Text size" scrollable={false}>
      {READING_SIZES.map(option => <Option key={option.value} label={option.label} selected={option.value === size} onPress={() => { setReadingSize(option.value); setSizeSheet(false); }} accessibilityLabel={`${option.label} text`} />)}
    </Sheet>
  </Screen>;
}
const styles = StyleSheet.create({
  tools: { flexDirection: 'row', gap: S.xs }, pad: { padding: S.gutter },
  head: { paddingHorizontal: W.textPad, paddingTop: S.row + S.xxs * 3 }, title: { marginTop: S.xs },
  paragraphs: { marginTop: S.header, gap: S.header }, source: { marginTop: S.header },
  steps: { flexDirection: 'row', gap: S.md }, step: { flex: 1 }, gate: { marginTop: S.row },
  notes: { marginTop: S.header, gap: S.sm },
  reflect: { marginTop: S.sm, fontSize: W.quoteRow, lineHeight: W.quoteRow * 1.4 },
});
