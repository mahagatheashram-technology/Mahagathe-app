import { useRootNavigationState, useRouter, useSegments, type Href } from 'expo-router';
import { useEffect, useMemo } from 'react';

import { Notifications, REMINDER_CHANNEL, askNotificationPermission, ensureReminderChannel, patchReminders, useExactAlarms, planReminders, useContinueReading, useNotificationPermission, useOnboarding, useReminderState, useSession, type ReminderPlan } from '@/data';

/** Long enough for Home to settle before the phone's own question covers it. */
const ASK_AFTER_MS = 1500;

Notifications?.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

let queue = Promise.resolve();
/** One at a time, so a quick off-and-on can never leave the older choice behind. */
function apply(plan: ReminderPlan) {
  if (!Notifications) return;
  const N = Notifications;
  queue = queue.then(async () => {
    await ensureReminderChannel();
    for (const id of plan.cancel) await N.cancelScheduledNotificationAsync(id);
    for (const { id, hour, minute, title, body, href } of plan.schedule) {
      await N.scheduleNotificationAsync({
        identifier: id, content: { title, body, data: { href } },
        trigger: { type: N.SchedulableTriggerInputTypes.DAILY, hour, minute, channelId: REMINDER_CHANNEL },
      });
    }
  }).catch(error => { console.warn('Reminders could not be updated', error); });
}

function Sync() {
  const state = useReminderState(); const permission = useNotificationPermission(); const exact = useExactAlarms();
  const { canUsePersonalFeatures: member } = useSession(); const resume = useContinueReading();
  const onboarding = useOnboarding(); const segments = useSegments();
  const { ready, asked, reading, word } = state;

  // NOT-01: the reading reminder is on from the start, so the phone's question is asked once, on first reaching a tab.
  const ask = ready && !asked && permission === 'askable' && (reading.on || word.on) && !!onboarding?.seen && segments[0] === '(tabs)';
  useEffect(() => {
    if (!ask) return;
    const timer = setTimeout(() => { void patchReminders({ asked: true }); void askNotificationPermission(); }, ASK_AFTER_MS);
    return () => clearTimeout(timer);
  }, [ask]);

  const episode = resume ? resume.episode : resume;
  const plan = useMemo(() => ready && permission ? JSON.stringify(planReminders({ allowed: permission === 'granted', reading, word, resume: episode, member })) : null,
    [ready, permission, reading, word, episode, member]);
  // Scheduled again once exact alarms are allowed: Android fixes how an alarm is timed when it is set.
  useEffect(() => { if (plan && exact !== undefined) apply(JSON.parse(plan) as ReminderPlan); }, [plan, exact]);
  return null;
}

/** NOT-04: tapping a reminder opens its page, also when the tap is what started the app. */
function OpenOnTap({ N }: { N: NonNullable<typeof Notifications> }) {
  const router = useRouter(); const navigationReady = !!useRootNavigationState()?.key;
  const response = N.useLastNotificationResponse();
  useEffect(() => {
    const href = response?.notification.request.content.data?.href;
    if (!navigationReady || typeof href !== 'string' || !href.startsWith('/')) return;
    N.clearLastNotificationResponse();
    router.navigate(href as Href);
  }, [N, response, navigationReady, router]);
  return null;
}

/** Keeps the phone's scheduled reminders equal to the choices in Profile. Renders nothing. */
export function ReminderSync() {
  return Notifications ? <><Sync /><OpenOnTap N={Notifications} /></> : null;
}
