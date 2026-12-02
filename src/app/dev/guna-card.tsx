import { View } from 'react-native';

import { GunaShareCard } from '@/features/gunometer/v17/GunaShareCard';

/** Dev preview of the Gunometer share image (the real one is captured offscreen). */
export default function GunaCardPreview() {
  return <View style={{ flex: 1, backgroundColor: '#2A2520', alignItems: 'center', justifyContent: 'center' }}>
    <GunaShareCard result={{ dominant: 'rajas', percents: { sattva: 22, rajas: 56, tamas: 22 } }} />
  </View>;
}
