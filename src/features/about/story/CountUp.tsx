import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { View, type StyleProp, type TextStyle } from 'react-native';

import { T } from '@/components/ui/v17';
import { v17Story as Y } from '@/theme/tokens';
import { useSeenOnce } from './inView';
import { useReducedMotion } from './motion';

const format = (n: number) => n.toLocaleString('en-IN');

/**
 * A figure that counts up once, the first time it scrolls into view. Screen readers always hear the final figure,
 * and it shows at once with reduced motion. Until it is seen, the final figure is shown, so it is readable even if
 * the count never runs.
 */
export function CountUp({ value, suffix = '', style }: { value: number; suffix?: string; style?: StyleProp<TextStyle> }) {
  const reduced = useReducedMotion();
  const box = useRef<ComponentRef<typeof View>>(null); const seen = useSeenOnce(box);
  const [shown, setShown] = useState(value);
  const ran = useRef(false);
  useEffect(() => {
    if (!seen || reduced || ran.current) return;
    ran.current = true;
    // A timer, not animation frames: frames can pause (background tabs, some Android power modes) and leave a low figure.
    const start = Date.now();
    const id = setInterval(() => {
      const k = Math.min(1, (Date.now() - start) / Y.countMs);
      setShown(Math.round(value * (1 - Math.pow(1 - k, 3))));
      if (k >= 1) clearInterval(id);
    }, Y.countStep);
    // If the count is cut short (unmount, or reduced motion switched on), land on the real figure.
    return () => { clearInterval(id); setShown(value); };
  }, [seen, reduced, value]);
  return <View ref={box} collapsable={false} accessible accessibilityLabel={`${format(value)}${suffix}`}>
    <T variant="title" style={[Y.impactNumber, style]}>{`${format(shown)}${suffix}`}</T>
  </View>;
}
