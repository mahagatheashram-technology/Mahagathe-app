import { Alert, Linking } from 'react-native';

import { VOLUNTEER_GROUP_URL } from '@/data';

/**
 * Final handover §1: registering to volunteer opens the sevaks' WhatsApp group invitation. There is no form.
 * Without WhatsApp the link opens in the browser. If neither can open it, say so instead of failing silently.
 */
export async function openVolunteerGroup() {
  try { await Linking.openURL(VOLUNTEER_GROUP_URL); }
  catch { Alert.alert('WhatsApp could not open', 'Please try again, or write to contact@mahagathe.org.'); }
}
