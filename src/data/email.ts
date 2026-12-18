/** A light check before Clerk sees it; Clerk does the real validation. */
export function normaliseEmail(value: string): string {
  const email = value.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw new Error('Enter a valid email address.');
  return email;
}
export const looksLikeEmail = (value: string) => { try { normaliseEmail(value); return true; } catch { return false; } };
/** "ra••••@gmail.com" */
export function maskEmail(email: string): string {
  const [local = '', domain = ''] = email.split('@');
  return `${local.slice(0, 2)}${'•'.repeat(Math.max(2, Math.min(4, local.length - 2)))}@${domain}`;
}
