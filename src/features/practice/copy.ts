const ones = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const tens = ['', '', 'twenty', 'thirty', 'forty'];
/** 29 → "Twenty-nine". Lamp counts only, 1–40. */
export function countWord(n: number): string {
  const word = n < 20 ? ones[n] : `${tens[Math.floor(n / 10)]}${n % 10 ? `-${ones[n % 10]}` : ''}`;
  return word.charAt(0).toUpperCase() + word.slice(1);
}
/** Line under the lamp ring on Practice. */
export function lampsLeftCopy(lit: number, total: number): string {
  if (lit <= 0) return 'Each day’s practice lights one lamp. Forty in all, at your own pace. No deadline.';
  if (lit >= total) return 'Each day’s practice lights one lamp. All forty are lit.';
  return `Each day’s practice lights one lamp. ${countWord(total - lit)} to go, at your own pace.`;
}
export function beginLabel(lit: number, total: number): string {
  return lit <= 0 ? 'Begin your first practice' : lit >= total ? 'Begin another Mandala' : 'Begin today’s practice';
}
