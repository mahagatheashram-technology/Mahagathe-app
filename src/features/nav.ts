import type { Href } from 'expo-router';

/** Routes owned by other areas are typed once they exist; until then they go through here. */
export const href = (path: string) => path as Href;
export const routes = { checklist: '/practice/checklist' } as const;
