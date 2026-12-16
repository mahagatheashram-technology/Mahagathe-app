import { formatRupees, istDate, withoutYear } from '../format';

export { formatRupees, withoutYear };

/** "Sunday 20 December 2026" (India time). */
export function longDate(iso: string) {
  const d = istDate(iso);
  return `${d.weekday} ${d.day} ${d.monthLong} ${d.year}`;
}
/** "Sun 20 Dec". */
export function shortDate(iso: string) {
  const d = istDate(iso);
  return `${d.weekdayShort} ${d.day} ${d.month}`;
}
/** "Sun 20 December". */
export function mediumDate(iso: string) {
  const d = istDate(iso);
  return `${d.weekdayShort} ${d.day} ${d.monthLong}`;
}
/** "18 December" from a yyyy-mm-dd date. */
export function dayMonth(date: string) {
  const d = istDate(`${date}T12:00:00+05:30`);
  return `${d.day} ${d.monthLong}`;
}
/** "18 Nov 2026" from an ISO instant. */
export function receiptDate(iso: string) {
  const d = istDate(iso);
  return `${d.day} ${d.month} ${d.year}`;
}
/** "Open to all" → "Open to everyone."; other values read as a sentence. */
export function audience(eligibility: string) {
  const text = /^open to all$/i.test(eligibility) ? 'Open to everyone' : eligibility;
  return `${text}.`;
}
/** "2 people" / "1 person". */
export const peopleText = (n: number) => `${n} ${n === 1 ? 'person' : 'people'}`;
/** "18th". */
export function ordinal(n: number) {
  const mod = n % 100;
  const suffix = mod >= 11 && mod <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th';
  return `${n}${suffix}`;
}
/** Today's four-digit year in India time. */
export const thisYear = () => istDate(new Date().toISOString()).year;

/** A calendar entry opened in the phone's calendar app. The date is all-day: times are still content to come. */
export function calendarUrl(e: { title: string; startsAt: string; location?: string; details?: string }) {
  const d = istDate(e.startsAt);
  const start = Date.UTC(d.year, Number(d.monthKey.slice(5)) - 1, d.day);
  const compact = (ms: number) => new Date(ms).toISOString().slice(0, 10).replace(/-/g, '');
  const params = new URLSearchParams({ action: 'TEMPLATE', text: e.title, dates: `${compact(start)}/${compact(start + 86_400_000)}` });
  if (e.location) params.set('location', e.location);
  if (e.details) params.set('details', e.details);
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
export const mapsUrl = (query: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;

/** "7:52 PM" (India time). */
export function timeOfDay(iso: string) {
  const d = new Date(new Date(iso).getTime() + 5.5 * 60 * 60 * 1000);
  const h = d.getUTCHours();
  return `${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
}
/** "18 November 2026". */
export function fullDate(iso: string) {
  const d = istDate(iso);
  return `${d.day} ${d.monthLong} ${d.year}`;
}
/** Today's day of the month in India time, capped at 28 so a monthly gift exists in every month. */
export const giftDay = () => Math.min(28, istDate(new Date().toISOString()).day);

/** S54.09 (pending): 80G is displayed only once the Trust confirms it. Until then no 80G option, line or note shows. */
export const EIGHTY_G_CONFIRMED = false;
/**
 * Online giving stays closed until Razorpay is live for the Trust: live keys, and a payment webhook registered in
 * the Razorpay dashboard so a gift is only recorded once it is paid. Until then Give shows "Coming soon".
 */
export const ONLINE_GIVING_OPEN = false;
