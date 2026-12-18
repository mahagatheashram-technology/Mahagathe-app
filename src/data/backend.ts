/** Expo inlines these direct property reads. Selection is fixed for the bundle. */
export const clerkPublishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim();
export const convexUrl = process.env.EXPO_PUBLIC_CONVEX_URL?.trim();
export const isLiveBackend = Boolean(clerkPublishableKey && convexUrl);
/** Set only by the `production` EAS profile. */
export const isProductionBuild = process.env.EXPO_PUBLIC_APP_ENV === 'production';
// A store build without its keys would otherwise run the zero-key demo with sample data. Fail loudly instead.
if (isProductionBuild && !isLiveBackend) throw new Error('Production build is missing EXPO_PUBLIC_CONVEX_URL or EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY.');
if (isProductionBuild && !clerkPublishableKey?.startsWith('pk_live_')) throw new Error('Production build must use the Clerk production key (pk_live_…).');
