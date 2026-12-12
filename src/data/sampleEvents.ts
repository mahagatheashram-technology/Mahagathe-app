/**
 * S-EVENT (confirmed): the app shows actual upcoming events only, and hides the section when there are none.
 * These are the sample events the seed and backend tests still use; the app never shows them, in mock or live mode.
 * The content team has not sent any real events yet, so the Sangha tab currently lists none.
 */
export const SAMPLE_EVENT_IDS: readonly string[] = ['ev-sunday-sitting', 'ev-yuva-class', 'ev-abhyudaya'];
export const isActualEvent = (event: { id: string }) => !SAMPLE_EVENT_IDS.includes(event.id);
