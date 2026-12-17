import { Redirect, useRouter } from 'expo-router';

import { MEDITATION_REGISTRATION_ONLY, useMeditationAccess, useRegisterForMeditation, type MeditationPractice } from '@/data';
import { ContactFormScreen } from '@/features/sangha/v17/ContactFormScreen';
import { PRACTICE_NAME, REGISTER_FOR, REGISTER_INTRO, REGISTERED_THANKS } from './copy';

/**
 * R2-MED-01 / R2-MED-03: register for Samatha Meditation or Dhyanbhaari. Registering never opens the practice;
 * the team calls, the Bandhu attends the session, and staff approve access in the backend.
 */
export function MeditationRegisterScreen({ practice }: { practice: MeditationPractice }) {
  const router = useRouter();
  const access = useMeditationAccess();
  const register = useRegisterForMeditation();
  // Alpha registers for Samatha only.
  if (practice === 'dhyanbhaari' && MEDITATION_REGISTRATION_ONLY) return <Redirect href="/(tabs)/practice" />;
  // Dhyanbhaari opens only after the Samatha Mandala is complete.
  if (practice === 'dhyanbhaari' && access && !access.dhyanbhaariEligible && access.dhyanbhaari === 'none') return <Redirect href="/(tabs)/practice" />;
  const back = () => router.canGoBack() ? router.back() : router.replace('/(tabs)/practice');
  return <ContactFormScreen place="practice" tag={`Practice · ${PRACTICE_NAME[practice]}`} title={REGISTER_FOR[practice]} intro={REGISTER_INTRO[practice]} submitLabel="Register"
    thanks={REGISTERED_THANKS} backLabel="Practice" onBack={back}
    submitted={!!access && access[practice] !== 'none'}
    onSubmit={async form => {
      await register(practice, { name: form.fullName, phone: form.mobile || form.guardianMobile || '', email: form.email || undefined, city: form.city });
    }} />;
}
