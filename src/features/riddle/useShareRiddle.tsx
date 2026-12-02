import * as Sharing from 'expo-sharing';
import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Alert, Platform, Share, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { riddleShareText, type Riddle } from '@/data';
import { v17Area } from '@/theme/tokens';
import { ShareAnswerCard, ShareQuestionCard } from './ShareCards';

/**
 * "Challenge a friend" (before answering) and "Share the answer" (after) share a 9:16 image of the card.
 * The card is drawn off screen and captured with react-native-view-shot, then handed to the system share
 * sheet. On web, or where file sharing is missing, the same words go out as text.
 */
export function useShareRiddle(riddle: Riddle | null | undefined): { share: () => Promise<void>; busy: boolean; host: ReactNode } {
  const ref = useRef<ComponentRef<typeof View>>(null); const [busy, setBusy] = useState(false);
  const answered = !!riddle?.revealed;
  const share = async () => {
    if (!riddle || busy) return;
    setBusy(true);
    try {
      let sent = false;
      if (Platform.OS !== 'web' && ref.current && (await Sharing.isAvailableAsync())) {
        try {
          const uri = await captureRef(ref, { format: 'png', quality: 1, result: 'tmpfile', ...v17Area.share.capture });
          await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: answered ? 'Share the answer' : 'Challenge a friend' });
          sent = true;
        } catch { sent = false; }
      }
      if (!sent) await Share.share({ message: riddleShareText(riddle, answered) });
    } catch { Alert.alert('Sharing isn’t available here', 'Try again from your phone.'); } finally { setBusy(false); }
  };
  const host = riddle ? <View pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: 0, left: -10000 }}>
    <View ref={ref} collapsable={false}>{answered ? <ShareAnswerCard riddle={riddle} /> : <ShareQuestionCard riddle={riddle} />}</View>
  </View> : null;
  return { share, busy, host };
}
