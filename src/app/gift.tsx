import { Redirect } from 'expo-router';

import { isLiveBackend } from '@/data/backend';
import { GiftScreen } from '@/features/sangha/v17/GiftScreen';

/** Monthly giving is "coming soon" in the live app, so its management screen is only reachable in the demo. */
export default function Gift() { return isLiveBackend ? <Redirect href="/give" /> : <GiftScreen />; }
