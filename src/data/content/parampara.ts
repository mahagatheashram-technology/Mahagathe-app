/**
 * Guru Paramparā from the delivered "Guru parampara .pdf" (Round 2, R2-ABT-02). Spelling is the document's, unchanged.
 * The PDF's Devanagari does not extract cleanly, so only the transliterations are kept; one fragment after
 * "Mantragandaka" was dropped for that reason. Order: 1 is the first in the line of succession, 70 the present Mahādhibhū.
 */
export const DIVINE_ORDER: { label: string; value: string; note?: string }[] = [
  { label: 'Mata', value: 'Paashupata' },
  { label: 'Marga', value: 'Dakshinaa' },
  { label: 'Aacharana', value: 'Saamya' },
  { label: 'Sannyaasa Paddhati', value: 'Kutichaka' },
  { label: 'Sannyaasa Sampradaayam', value: 'Rudra' },
  { label: 'Prarambhapiitha', value: 'Rudra', note: 'The foundation stone of our Divine Order is Rudra.' },
  { label: 'Agra', value: 'Saambasadaashiva', note: 'The origin and repose of our Divine order is Ardhanaariishvari.' },
  { label: 'Abhyaarambha', value: 'Dakshinaamurthy', note: 'The inception of our Divine order is Dakshinaamurthy.' },
];
/** The Divine Line Of Command (Daivika abhyaajnaaya). */
export const DIVINE_LINE: { name: string; role: string }[] = [{ name: 'Sanatkumara', role: 'The Preceptor' }, { name: 'Naarada', role: 'The Initiator' }];
/** The Vedic Pre-eminence (Vaidika abhyaajnaaya). */
export const VEDIC_PREEMINENCE: string[] = ["Gautama", "Shandilya", "Bharadwaja", "Vasishtha", "Yajnavalkya"];
/** The Line Of Succession (Mahadhibhu abhyaajnaaya), first to present. */
export const SUCCESSION: string[] = ["Sutaara", "Taarana", "Suhotra", "Kankana", "Loka", "Jaigiishavya", "Dadhivaahana", "Rshabha", "Dharma", "Ugra", "Atri", "Sabaalaka", "Gautama", "Vedashirna", "Gokarna", "Shikhandibhrt", "Guhaavaasi", "Jathamaalii", "Attahaasa", "Laangalii", "Samyamii", "Shoolii", "Dindii", "Jundiishvara", "Sahishnu", "Somasharmaa", "Mahaakaala", "Lakuliisha", "Kaurushya", "Garga", "Mitra", "Kushika", "Paraashara", "Upamita", "Kapila", "Udita", "Aaranya", "Shara", "Kapaalabhaatii", "Taara", "Agni", "Jaya", "Itihaasa", "Purna", "Aabhaa", "Shuddha", "Prajnaachandra", "Amitamati", "Kavikratu", "Indrarshabhaa", "Kapardi", "Shakti", "Ruru", "Batuka", "Khyaana", "Mantragandaka", "Sugati", "Parimukti", "Brahmapoota", "Yoga", "Raama", "Diikshaa", "Vrata", "Arka", "Paramaadvaita", "Vyaasanga", "Paaramita", "Suvaas", "Trika", "Srita"];
