import * as Sharing from 'expo-sharing';
import { useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Alert, Platform, Share, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { ShareVakyamCard } from '@/features/riddle/ShareCards';
import { v17Area } from '@/theme/tokens';

/**
 * R2-GV-02: shares a Guru Vākyam as a 9:16 image, the same way the riddle is shared: drawn off screen, captured,
 * then handed to the share sheet. On web, or where file sharing is missing, the words go out as text.
 */
export function useShareVakyam(vakyam: { text: string; attribution: string } | null | undefined): { share: () => Promise<void>; host: ReactNode } {
  const ref = useRef<ComponentRef<typeof View>>(null); const [busy, setBusy] = useState(false);
  const share = async () => {
    if (!vakyam || busy) return;
    setBusy(true);
    try {
      let sent = false;
      if (Platform.OS !== 'web' && ref.current && (await Sharing.isAvailableAsync())) {
        try {
          const uri = await captureRef(ref, { format: 'png', quality: 1, result: 'tmpfile', ...v17Area.share.capture });
          await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: 'Share Mahamuni’s words' });
          sent = true;
        } catch { sent = false; }
      }
      if (!sent) await Share.share({ message: `“${vakyam.text}”\n— ${vakyam.attribution}\n\nShared from the Mahagathe app` });
    } catch { Alert.alert('Sharing isn’t available here', 'Try again from your phone.'); } finally { setBusy(false); }
  };
  const host = vakyam ? <View pointerEvents="none" aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ position: 'absolute', top: 0, left: -10000 }}>
    <View ref={ref} collapsable={false}><ShareVakyamCard text={vakyam.text} attribution={vakyam.attribution} /></View>
  </View> : null;
  return { share, host };
}
