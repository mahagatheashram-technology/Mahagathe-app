/**
 * Guru Paramparā from the delivered "Guru parampara .pdf" (Round 2, R2-ABT-02). The seventy names keep its spelling.
 * The PDF's Devanagari does not extract cleanly, so only the transliterations are kept; one fragment after
 * "Mantragandaka" was dropped for that reason. Order: 1 is the first in the line of succession, 70 the present Mahādhibhū.
 */
/** Spelling and `meaning` follow the final handover of 17 Dec 2026 (answers 13–20), word for word. `value` is the term inside `meaning`. */
export const DIVINE_ORDER: { label: string; value: string; meaning: string }[] = [
  { label: 'Mata', value: 'Pāśupata', meaning: 'Mata means a school of spiritual thought. Our Mata is Pāśupata, a Vedic spiritual tradition centred on the understanding of Paśupati.' },
  { label: 'Mārga', value: 'Dakṣiṇā', meaning: 'Mārga means the spiritual path one follows. Our Mārga is Dakṣiṇā.' },
  { label: 'Ācaraṇa', value: 'Samaya', meaning: 'Ācaraṇa means the way spiritual principles are practised through one’s conduct. Our Ācaraṇa is Samaya.' },
  { label: 'Saṃnyāsa Paddhati', value: 'Kuṭīcaka', meaning: 'Saṃnyāsa Paddhati refers to the prescribed way of monastic living and renunciation. Our Paddhati is Kuṭīcaka.' },
  { label: 'Saṃnyāsa Sampradāya', value: 'Rudra', meaning: 'It is the spiritual tradition guiding those who undertake monastic life. Our Saṃnyāsa Sampradāya is Rudra.' },
  { label: 'Prārambhapīṭha', value: 'Rudra', meaning: 'Prārambhapīṭha refers to the foundational seat of the spiritual order. Our Prārambhapīṭha is Rudra.' },
  { label: 'Agra', value: 'Sāmbasadāśiva', meaning: 'Agra refers to the foremost divine principle of the tradition. Our Agra is Sāmbasadāśiva.' },
  { label: 'Abhyārambha', value: 'Dakṣiṇāmūrti', meaning: 'Abhyārambha refers to the inception of the Divine Order. In our tradition, it is Dakṣiṇāmūrti.' },
];
/** The Divine Line of Command (Daivika Abhyājñāya), answers 7 and 8. */
export const DIVINE_LINE: { name: string; role: string; about: string }[] = [
  { name: 'Sanatkumāra', role: 'The Preceptor', about: 'Sanatkumāra is the Preceptor of our Divine Order. A Preceptor imparts spiritual knowledge and guides the understanding of truth.' },
  { name: 'Nārada', role: 'The Initiator', about: 'Devarṣi Nārada is the Initiator of our Divine Order. According to our tradition, Nārada established the order at Kanyakumari.' },
];
/** The Vedic Pre-eminence (Vaidika Abhyājñāya), answer 10: a group of five, not a succession. */
export const VEDIC_PREEMINENCE: string[] = ['Gautama', 'Śāṇḍilya', 'Bharadvāja', 'Vasiṣṭha', 'Yājñavalkya'];
/**
 * The rest of the 21 Guru Paramparā answers (final handover, 17 Dec 2026), word for word, by answer number.
 * Approved for use subject to final traditional review.
 */
export const PARAMPARA_ANSWERS = {
  mahamuni: [
    'Venerable Mahamuni Sritha Mahagatha is the 70th Mahādhibhū of the Rudra Sampradāya and the spiritual head of the Mahāpāśupata lineage.',
    'Having lived a life of intense spiritual discipline in the Himalayas, His Holiness came to live among people under the guidance of His Guru. His Holiness guides individuals towards conscious living, spiritual understanding and inner attainment.',
  ],
  whatItIs: 'Guru Paramparā is the continuous transmission of spiritual knowledge, wisdom and discipline from Guru to disciple across generations.',
  whyItMatters: 'It preserves the authenticity of spiritual knowledge. Through the Paramparā, knowledge is understood, practised, experienced and passed on to future generations.',
  divineOrder: 'Rudra is the foundation of our Divine Order. Sāmbasadāśiva and Ardhanārīśvarī represent its origin and repose. Dakṣiṇāmūrti represents its inception.',
  lineOfCommand: 'Known as Daivika Abhyājñāya, it represents the divine authority through which the tradition receives and transmits spiritual knowledge. Sanatkumāra and Nārada hold significant positions in this order.',
  vedicPreeminence: 'Known as Vaidika Abhyājñāya, it acknowledges the revered Vedic sages associated with the spiritual wisdom of our tradition.',
  fiveSages: 'Our Paramparā honours these five sages as part of its Vedic heritage.',
  succession: 'Known as Mahādhibhū Abhyājñāya, it represents the succession of seventy spiritual heads, beginning with Sutāra and continuing to Śritaḥ, Venerable Mahamuni.',
  mahadhibhu: 'A Mahādhibhū is the spiritual head of the Dakṣiṇeśvara Mahādhīnam, entrusted with preserving, guiding and continuing the spiritual tradition.',
  today: 'Our tradition traces its continuity from the Divine Order through the Divine Line of Command, the Vedic sages and the succession of seventy Mahādhibhūs, continuing today under Venerable Mahamuni.',
} as const;
/** The Line of Succession (Mahādhibhū Abhyājñāya), first to present. Names keep the PDF's spelling until the team sends all seventy in IAST; the last is spelled as in the final handover. */
export const SUCCESSION: string[] = ["Sutaara", "Taarana", "Suhotra", "Kankana", "Loka", "Jaigiishavya", "Dadhivaahana", "Rshabha", "Dharma", "Ugra", "Atri", "Sabaalaka", "Gautama", "Vedashirna", "Gokarna", "Shikhandibhrt", "Guhaavaasi", "Jathamaalii", "Attahaasa", "Laangalii", "Samyamii", "Shoolii", "Dindii", "Jundiishvara", "Sahishnu", "Somasharmaa", "Mahaakaala", "Lakuliisha", "Kaurushya", "Garga", "Mitra", "Kushika", "Paraashara", "Upamita", "Kapila", "Udita", "Aaranya", "Shara", "Kapaalabhaatii", "Taara", "Agni", "Jaya", "Itihaasa", "Purna", "Aabhaa", "Shuddha", "Prajnaachandra", "Amitamati", "Kavikratu", "Indrarshabhaa", "Kapardi", "Shakti", "Ruru", "Batuka", "Khyaana", "Mantragandaka", "Sugati", "Parimukti", "Brahmapoota", "Yoga", "Raama", "Diikshaa", "Vrata", "Arka", "Paramaadvaita", "Vyaasanga", "Paaramita", "Suvaas", "Trika", "Śritaḥ"];
