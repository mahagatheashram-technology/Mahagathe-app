import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { BottomActions, Button, Input, Option, Sheet, T, TimeWheel, type WheelTime } from '@/components/ui/v17';
import { AppleConfirmationCancelledError, ONBOARDING_AGE_BANDS, formatReminderTime, formatRupees, type OnboardingAgeBand } from '@/data';
import { useTheme } from '@/theme/ThemeProvider';
import type { Appearance } from '@/theme/tokens';
import { v17Size as Z, v17Space as S } from '@/theme/tokens';

const toWheel = (time: string | null, fallback: string): WheelTime => {
  const [h, m] = (time ?? fallback).split(':').map(Number);
  return { hour12: h % 12 || 12, minute: m, pm: h >= 12 };
};
const toTime = ({ hour12, minute, pm }: WheelTime) => `${String((hour12 % 12) + (pm ? 12 : 0)).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

/** TimePicker sheet. Saving turns the reminder on; "Turn this reminder off" keeps the chosen time. */
export function TimeSheet({ visible, title, time, defaultTime, on, onSave, onTurnOff, onClose }: {
  visible: boolean; title: string; time: string | null; defaultTime: string; on: boolean;
  onSave: (time: string) => void; onTurnOff: () => void; onClose: () => void;
}) {
  return <Sheet visible={visible} onClose={onClose} title={title} scrollable={false}>
    <TimeBody initial={time ?? defaultTime} on={on} onSave={onSave} onTurnOff={onTurnOff} onClose={onClose} />
  </Sheet>;
}
function TimeBody({ initial, on, onSave, onTurnOff, onClose }: { initial: string; on: boolean; onSave: (time: string) => void; onTurnOff: () => void; onClose: () => void }) {
  const [draft, setDraft] = useState(() => toWheel(initial, initial));
  const label = formatReminderTime(toTime(draft));
  return <>
    <T variant="meta" style={{ fontSize: Z.smallText }}>One gentle reminder at this time each day.</T>
    <View style={styles.wheel}><TimeWheel value={draft} onChange={setDraft} /></View>
    <View style={styles.actions}>
      <Button label={`Save, ${label}`} onPress={() => { onSave(toTime(draft)); onClose(); }} />
      <Button label="Turn this reminder off" kind="tertiary" disabled={!on} onPress={() => { onTurnOff(); onClose(); }} />
    </View>
  </>;
}

const OPTIONS: { value: Appearance; label: string }[] = [
  { value: 'system', label: 'Follow phone' }, { value: 'light', label: 'Light' }, { value: 'dark', label: 'Dark' },
];
export const appearanceLabel = (appearance: Appearance) => OPTIONS.find(o => o.value === appearance)?.label ?? 'Follow phone';
/** Appearance chooser: three options, the current one ticked. */
export function AppearanceSheet({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { appearance, setAppearance } = useTheme();
  return <Sheet visible={visible} onClose={onClose} title="Appearance">
    <T variant="meta" style={{ fontSize: Z.smallText }}>Follow phone uses your phone’s own light or dark setting.</T>
    <View accessibilityRole="radiogroup" accessibilityLabel="Appearance" style={styles.options}>
      {OPTIONS.map(o => <Option key={o.value} label={o.label} selected={appearance === o.value} onPress={() => { setAppearance(o.value); onClose(); }} />)}
    </View>
  </Sheet>;
}

/** Edit name sheet (the only profile field a person can change here). */
export function NameSheet({ visible, name, onSave, onClose }: { visible: boolean; name: string; onSave: (name: string) => Promise<void>; onClose: () => void }) {
  return <Sheet visible={visible} onClose={onClose} title="Your name"><NameBody name={name} onSave={onSave} onClose={onClose} /></Sheet>;
}
function NameBody({ name, onSave, onClose }: { name: string; onSave: (name: string) => Promise<void>; onClose: () => void }) {
  const [draft, setDraft] = useState(name === 'Friend' ? '' : name); const [busy, setBusy] = useState(false); const [failed, setFailed] = useState(false);
  const { colors } = useTheme();
  const save = async () => {
    setBusy(true); setFailed(false);
    try { await onSave(draft); onClose(); } catch { setFailed(true); setBusy(false); }
  };
  return <>
    <Input label="Name" value={draft} onChangeText={setDraft} maxLength={80} autoCapitalize="words" returnKeyType="done" onSubmitEditing={() => { if (draft.trim() && !busy) void save(); }} />
    {failed ? <T variant="meta" color={colors.redText} accessibilityLiveRegion="polite">We could not save this. Please try again.</T> : null}
    <BottomActions style={styles.noSide}>
      <Button label="Save" disabled={!draft.trim() || busy} onPress={save} />
      <Button label="Cancel" kind="tertiary" disabled={busy} onPress={onClose} />
    </BottomActions>
  </>;
}

/** PRO-02 / PRO-03: change the age band (the approved bands only). Saving an under-18 band goes on to guardian consent. */
export function AgeSheet({ visible, value, onSave, onClose }: { visible: boolean; value: OnboardingAgeBand | undefined; onSave: (band: OnboardingAgeBand) => Promise<void>; onClose: () => void }) {
  return <Sheet visible={visible} onClose={onClose} title="Age group"><AgeBody value={value} onSave={onSave} onClose={onClose} /></Sheet>;
}
function AgeBody({ value, onSave, onClose }: { value: OnboardingAgeBand | undefined; onSave: (band: OnboardingAgeBand) => Promise<void>; onClose: () => void }) {
  const [busy, setBusy] = useState(false); const [failed, setFailed] = useState(false); const { colors } = useTheme();
  const choose = async (band: OnboardingAgeBand) => {
    setBusy(true); setFailed(false);
    try { await onSave(band); } catch { setFailed(true); } finally { setBusy(false); }
  };
  return <>
    <T variant="meta" style={{ fontSize: Z.smallText }}>Only an age band, never your birthday. If you are under 18, we will seek consent from your parent or guardian.</T>
    <View accessibilityRole="radiogroup" accessibilityLabel="Age group" style={styles.options}>
      {ONBOARDING_AGE_BANDS.map(b => <Option key={b.value} label={b.label} selected={value === b.value} onPress={() => { if (!busy) void choose(b.value); }} />)}
    </View>
    {failed ? <T variant="meta" color={colors.redText} accessibilityLiveRegion="polite">We could not save this. Please try again.</T> : null}
    <Button label="Cancel" kind="tertiary" disabled={busy} onPress={onClose} />
  </>;
}

const DELETED = ['Your practice record and guna', 'Saved words, reading place and reminders', 'Your plans; places you hold are released'];
/** DeleteAccount sheet: what is deleted, stopped and kept. */
export function DeleteSheet({ visible, gift, onConfirm, onClose }: { visible: boolean; gift: number | null; onConfirm: () => Promise<void>; onClose: () => void }) {
  return <Sheet visible={visible} onClose={onClose} title="Delete your account?"><DeleteBody gift={gift} onConfirm={onConfirm} onClose={onClose} /></Sheet>;
}
function DeleteBody({ gift, onConfirm, onClose }: { gift: number | null; onConfirm: () => Promise<void>; onClose: () => void }) {
  const [busy, setBusy] = useState(false); const [failed, setFailed] = useState<string | null>(null);
  const { colors } = useTheme();
  const confirm = async () => {
    setBusy(true); setFailed(null);
    try { await onConfirm(); } catch (e: unknown) {
      setFailed(e instanceof AppleConfirmationCancelledError ? e.message : 'We could not delete your account. Please try again.'); setBusy(false);
    }
  };
  const group = (heading: string, lines: string[]) => <View style={styles.group}>
    <T variant="item">{heading}</T>
    {lines.map(line => <View key={line} style={styles.bullet}><T variant="meta" style={{ fontSize: Z.smallText }}>•</T><T variant="meta" style={[styles.bulletText, { fontSize: Z.smallText }]}>{line}</T></View>)}
  </View>;
  return <>
    <T variant="body" color={colors.meta}>This can’t be undone.</T>
    {group('Deleted', DELETED)}
    {gift != null ? group('Stopped', [`Your monthly donation of ${formatRupees(gift)}`]) : null}
    {group('Kept', ['Gift receipts, for as long as tax law requires'])}
    {failed ? <T variant="meta" color={colors.redText} accessibilityLiveRegion="polite">{failed}</T> : null}
    <BottomActions style={styles.noSide}>
      <Button label="Delete my account" disabled={busy} onPress={confirm} />
      <Button label="Keep my account" kind="tertiary" disabled={busy} onPress={onClose} />
    </BottomActions>
  </>;
}

const styles = StyleSheet.create({
  wheel: { marginTop: S.xs },
  actions: { gap: S.actionGap, marginTop: S.sm },
  options: { gap: S.actionGap },
  noSide: { paddingHorizontal: 0, paddingBottom: 0 },
  group: { gap: S.xxs },
  bullet: { flexDirection: 'row', gap: S.md, paddingLeft: S.md },
  bulletText: { flex: 1 },
});
