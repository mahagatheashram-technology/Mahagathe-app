import { View } from 'react-native';
import Svg, { G, Polyline } from 'react-native-svg';

import { useTheme } from '@/theme/ThemeProvider';
import { v17Guna, v17Wisdom as W } from '@/theme/tokens';
import type { Guna } from '@/data';

const strands = ['sattva', 'rajas', 'tamas'] as const;
const label = (g: Guna) => g[0].toUpperCase() + g.slice(1);
/** Three woven strands; each strand's width follows its share. Colours follow light and dark. */
export function GunaRope({ percents, width, height = W.ropeHeight }: { percents: Record<Guna, number>; width: number; height?: number }) {
  const { mode } = useTheme(); const c = v17Guna[mode]; const amp = height * W.ropeAmplitude;
  return <View accessible accessibilityRole="image" accessibilityLabel={strands.map(g => `${label(g)} ${percents[g]} percent`).join(', ')}>
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {strands.map((g, k) => {
        const sw = W.ropeMinStroke + percents[g] * W.ropeStrokePerPercent * (height / W.ropeHeight);
        const points = Array.from({ length: Math.max(0, Math.ceil((width - 2 * W.ropeInset + 2) / W.ropeStep)) }, (_, n) => {
          const x = W.ropeInset + n * W.ropeStep;
          return `${x},${height / 2 + amp * Math.sin(2 * Math.PI * x / (width / W.ropeLambda) + k * 2 * Math.PI / 3)}`;
        }).join(' ');
        return <G key={g}>
          {g === 'sattva' ? <Polyline points={points} fill="none" stroke={c.edge} strokeWidth={sw + W.ropeOutline} strokeLinecap="round" strokeLinejoin="round" /> : null}
          <Polyline points={points} fill="none" stroke={c[g]} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" />
        </G>;
      })}
    </Svg>
  </View>;
}
