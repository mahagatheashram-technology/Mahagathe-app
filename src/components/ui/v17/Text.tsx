import type { TextProps } from 'react-native';

import { AppText } from '../AppText';
import { useTheme } from '@/theme/ThemeProvider';
import { v17Type } from '@/theme/tokens';

export type TVariant = keyof typeof v17Type;
export type TProps = TextProps & { variant?: TVariant; color?: string; /** Muted ink from the surrounding surface (works inside the Player hall). */ tone?: 'meta' };
/** Reuse AppText so native font/baseline handling stays shared with existing routes. */
export function T({ variant = 'body', color, tone, style, ...props }: TProps) {
  const { colors } = useTheme();
  const ink = ['display', 'title', 'section', 'quote', 'quoteSmall'].includes(variant) ? colors.title
    : tone === 'meta' || ['meta', 'caption'].includes(variant) ? colors.meta
    : variant === 'eyebrow' ? colors.meta : variant === 'devanagari' ? colors.mark : colors.text;
  return <AppText {...props} accessibilityRole={props.accessibilityRole ?? (['display', 'title', 'section'].includes(variant) ? 'header' : undefined)}
    style={[v17Type[variant], { color: color ?? ink }, style]} />;
}
