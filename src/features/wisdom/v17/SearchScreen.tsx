import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Gutter, QuoteCard, useWisdomBack, asHref, semibold } from './parts';
import { CardRows, Chip, DetailHeader, ListRow, Screen, SearchBar, SectionTitle, Slot, T } from '@/components/ui/v17';
import { HELP_TOPICS, SEARCH_EXAMPLES, SEARCH_TOPICS, relatedTopics, topicOf, useHelpTopicVakyams, useWisdomSearchV17, type HelpTopic, type SearchHit } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Size as Z, v17Space as S, v17Wisdom as W } from '@/theme/tokens';

/** `/search`: start, results and "no close match" states. Results run when you press search or pick a topic. */
export function SearchScreen() {
  const back = useWisdomBack(); const router = useRouter(); const { colors } = useTheme();
  // `?q=` opens straight into results (the "Looking for help with" tiles).
  const { q, topic } = useLocalSearchParams<{ q?: string; topic?: string }>();
  const [draft, setDraft] = useState(q ?? ''); const [query, setQuery] = useState((q ?? '').trim());
  // R2-WIS-01: a help-topic tile shows that topic's Vākyams only, until the Bandhu types something else.
  const [helpTopic, setHelpTopic] = useState(() => HELP_TOPICS.find(t => t.id === topic)?.id as HelpTopic | undefined);
  const topicOutcome = useHelpTopicVakyams(helpTopic);
  const searched = useWisdomSearchV17(helpTopic ? '' : query);
  const outcome = topicOutcome ?? searched;
  const run = (text: string) => { setHelpTopic(undefined); setDraft(text); setQuery(text.trim()); };
  const clear = () => run('');
  const topics = (list: readonly string[]) => <View style={[styles.chips, outcome.state === 'none' && styles.centred]}>
    {list.map(t => <Chip key={t} label={t} selected={topicOf(query) === t} onPress={() => run(topicOf(query) === t ? '' : t)} />)}
  </View>;
  return <Screen place="wisdom">
    <DetailHeader backLabel="Wisdom" onBack={back} />
    <Gutter top={S.input}><SearchBar value={draft} onChangeText={t => { setDraft(t); if (!t) setQuery(''); }} onSubmitEditing={() => run(draft)} onClear={clear} autoFocus={false} /></Gutter>
    {outcome.state === 'start' ? <>
      <SectionTitle style={styles.topTitle}>Try a topic</SectionTitle>
      {topics(SEARCH_TOPICS)}
      <SectionTitle>Or ask in your own words</SectionTitle>
      <Gutter><CardRows>{SEARCH_EXAMPLES.map(q => <ListRow key={q} icon="search" title={q} right="none" onPress={() => run(q)} />)}</CardRows></Gutter>
      <View style={{ flexGrow: 1 }} />
      <T variant="meta" style={styles.footnote}>Search looks for meaning across Venerable Mahamuni’s approved Vākyams and the published series. Nothing is written by AI.</T>
    </> : outcome.state === 'results' ? <>
      {outcome.topic ? <View style={[styles.chips, { paddingTop: S.input }]}>{[outcome.topic, ...relatedTopics(outcome.topic)].map(t => <Chip key={t} label={t} selected={t === outcome.topic} onPress={() => run(t === outcome.topic ? '' : t)} />)}</View> : null}
      <T variant="meta" style={[styles.label, semibold]}>{helpTopic ? 'Guru Vākyams on this' : 'Closest in meaning'}</T>
      <Gutter><QuoteCard>{outcome.hits.map((hit, i) => <Hit key={hit.id} hit={hit} first={!i} onPress={() => router.push(asHref(hit.href))} />)}</QuoteCard></Gutter>
      <View style={{ height: Z.large }} />
    </> : <>
      <View style={styles.none}>
        <T variant="section">{helpTopic ? 'No Vākyams on this yet' : 'No close match yet'}</T>
        <T variant="body" color={colors.meta} style={styles.noneBody}>{helpTopic ? 'Venerable Mahamuni’s words on this topic will appear here as they are added.' : 'Venerable Mahamuni hasn’t spoken on this in the app yet. Try other words, or one of these topics.'}</T>
      </View>
      {topics(SEARCH_TOPICS.slice(0, 5))}
      {outcome.nearest ? <>
        <T variant="meta" style={[styles.label, semibold]}>The nearest we have</T>
        <Gutter><QuoteCard><Hit hit={outcome.nearest} first onPress={() => router.push(asHref(outcome.nearest!.href))} /></QuoteCard></Gutter>
      </> : null}
      <View style={{ height: Z.large }} />
    </>}
  </Screen>;
}
function Hit({ hit, first, onPress }: { hit: SearchHit; first: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  const top = first ? null : { borderTopWidth: Z.border, borderTopColor: colors.hairline };
  return <Pressable accessibilityRole="link" accessibilityLabel={`${hit.title}. ${hit.meta}`} onPress={onPress} style={[styles.hit, top]}>
    {hit.kind === 'episode' ? <T variant="devanagari" style={styles.mark}>{hit.mark}</T> : null}
    <View style={styles.hitCopy}>
      <T variant={hit.kind === 'vakyam' ? 'quote' : 'item'} style={hit.kind === 'vakyam' ? styles.quote : undefined}>{hit.title}</T>
      {hit.body ? <T variant="body" numberOfLines={3} style={styles.body}>{hit.body}</T> : hit.kind === 'episode' ? <Slot label="episode summary" style={styles.slot} /> : null}
      <T variant="caption" style={styles.meta}>{hit.meta}</T>
    </View>
  </Pressable>;
}
const styles = StyleSheet.create({
  topTitle: { marginTop: W.textPad }, chips: { flexDirection: 'row', flexWrap: 'wrap', gap: S.md, paddingHorizontal: S.gutter }, centred: { justifyContent: 'center', paddingTop: S.actionTop - S.xs },
  footnote: { paddingHorizontal: W.textPad, paddingTop: W.textPad, paddingBottom: S.actionBottom }, label: { marginHorizontal: S.gutter, marginTop: S.header, marginBottom: S.md },
  none: { paddingHorizontal: W.textPad, paddingTop: S.actionBottom - S.xxs * 1, alignItems: 'center' }, noneBody: { marginTop: S.sm, textAlign: 'center' },
  hit: { flexDirection: 'row', gap: S.row, paddingVertical: S.input, paddingHorizontal: S.cardPad }, hitCopy: { flex: 1, minWidth: 0 }, mark: { fontSize: W.devanagariRowSearch, lineHeight: W.devanagariRowSearch, marginTop: S.xs },
  quote: { fontSize: W.quoteRow, lineHeight: W.quoteRow * 1.4 }, body: { marginTop: S.xs, fontSize: Z.smallText }, meta: { marginTop: S.xs }, slot: { marginTop: S.xs },
});
