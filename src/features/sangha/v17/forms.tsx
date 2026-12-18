import { Redirect, useRouter } from 'expo-router';

import { useProgramme, useProgrammeRegistration } from '@/data';
import { ContactFormScreen } from './ContactFormScreen';

/** NEW-03: "Register for {programme}" (title is new copy for review; Register and the confirmation are approved). */
export function ProgrammeRegisterScreen({ programmeId }: { programmeId: string }) {
  const router = useRouter();
  const programme = useProgramme(programmeId);
  const { submitted, submit } = useProgrammeRegistration(programmeId);
  if (!programme) return <Redirect href="/(tabs)/sangha" />;
  const back = () => router.canGoBack() ? router.back() : router.replace({ pathname: '/programme/[id]', params: { id: programme.id } });
  return <ContactFormScreen tag={`Sangha · ${programme.name}`} title={`Register for ${programme.name}`} intro={programme.parentNote} submitLabel="Register"
    thanks="Thank you, Bandhu. We have received your registration. Our Mahagathe team will contact you with further details."
    backLabel={programme.name} onBack={back} forChild={programme.kind === 'enrol'} submitted={submitted} onSubmit={submit} />;
}
