# Content fill: coverage of the content requests (12 Dec 2026)

Delivery read: `Mahagathe app content/` 01 (screen copy, 17 sheets, ~500 rows), 02 (40 Guru Vākyams), 03 (60 riddles),
04 (100 Mahābhārata episodes), 06 (26 product decisions), 07 (editorial guidelines). **There is no file 05**, and nothing
in the delivery says what it was. Its contents are not assumed.

How the screen copy was applied, by the delivery's own Status column:
- **Approved editorial**: used verbatim.
- **New copy for review**: not applied; our existing copy stays. It is suggested microcopy, not approved.
- **Pending confirmation**: left as dashed `Slot` / `[placeholder]`.
- **Removed / superseded**: plain copy removed where it existed. Flows were not rebuilt (see "Not done").

Legend: ✅ delivered and wired · 🟡 partly delivered · ❌ still missing · ⏸ delivered as a decision/flow change, not done in this PR

| Area | Request item | Delivered? | What it maps to | Where in the app |
|---|---|---|---|---|
| Daily | Vākyam of the day: supply | ✅ 40 (one month+). Replaces the 4 sample sayings | 02 GV-001…040 | `src/data/content/vakyams.ts` → `fixtures.vakyams` (`vk-001…040`), Convex seed |
| Daily | Daily riddle (Yakṣa praśna style), ≥60 | ✅ 60 (30 Yakṣa Praśna, 30 Gītā); **all 60 in the daily cycle for alpha** (owner, 12 Dec); each reveal shows "Draft for review" with its status, and DR-017 shows the note to revise its distractor. Replaces our draft riddle (its delivered version is DR-002) | 03 DR-001…060 | `src/data/content/riddles.ts` → `fixtures.yakshaQuestions`, Convex seed; reveal shows Sanskrit + "Think about it" |
| Practice | Guided audio recording | ❌ | S25.11 pending (P-AUDIO) | Player keeps silent timer; "About N min" slot stays |
| Practice | Title, subtitle, description | ✅ replaces our draft | S25.01–03 | `fixtures.practices[0]`, Practice / Player / Home card |
| Practice | "Before you sit": 3 lines | ✅ replaces our draft | S25.04–06 | `fixtures.practices[0].preparation`, Player pre-play |
| Practice | Checklist before first practices | ✅ **3 items**, not 4 (P-CHECK overrides) | S25.07–09 | `src/data/v17/practice.ts` |
| Practice | Mandala rules | ✅ copy | S27.01–03, S27.07 | Mandala screen; D-23 logic: a missed day restarts at Day 1, with the S27.06 restart line |
| Practice | Dhyanbhaari: what enrolled people see | 🟡 locked/eligible copy only | S25.14–17 | Practice path card. Instructions themselves not delivered |
| Practice | Daily reminder wording | 🟡 delivered (NEW-09.01–10) | NEW-09 | No notification code exists yet; reminder sheet title uses S62.01 |
| Wisdom | Vākyams with meaning and source | ✅ 40, word-for-word, meaning, theme, help topic, minutes | 02 | Vākyam page shows attribution, meaning, source sheet (document date, "not a confirmed talk date", reviewer pending) |
| Wisdom | The four themes | ✅ **renamed**: Self, Work, Relationships, Dharma | S17.05, W-THEME | `THEME_LABELS` (keys unchanged) |
| Wisdom | "Looking for help with…" topics | ✅ Finding Peace, Work Pressure, Relationship Challenges, Making Decisions | S17.06 | Wisdom tab tiles → search |
| Wisdom | Ādi Parva: ten episode titles | ✅ superseded by 15 Ādi episodes (and 85 more) | 04 | `src/data/content/mahabharata.ts` → `fixtures.seasons/episodes` |
| Wisdom | Each episode: text, verse range, reflection, 3 quiz questions, summary | 🟡 text + reflection + Debroy section for 100 episodes. **~95 words each, not ~1,500.** No quiz, no BORI verse range, no summary | 04 | Episode page; quiz section absent; search shows first paragraph |
| Wisdom | Episodes 1 and 3 drafts | ✅ replaced by delivered episodes 1 and 3 | 04 #1, #3 | `adi-e1`, `adi-e3` |
| Wisdom | Episode illustrations | ❌ | — | ImageSlot stays |
| Wisdom | Series covers (4) | ❌ | NEW-12.04 pending | ImageSlot stays |
| Wisdom | Rāmāyaṇa / Pāśupata / IKS descriptions and parts | 🟡 "Coming soon" approved; descriptions pending; Pāśupata part titles removed (W-SERIES) | NEW-12.01–03 | Series pages; our draft Rāmāyaṇa line and invented release months removed |
| Gunometer | The 24 questions | ❌ pending (24 vs 25 still open, G-COUNT) | S09.01 | unchanged |
| Gunometer | Result text for Sattva, Rajas, Tamas | ✅ replaces our drafts | S10.01–07 / S15 | `src/features/gunometer/v17/copy.ts`, result screen |
| Gunometer | Share image line per guṇa | ✅ (same as our drafts, now approved) | S16.01–03 | share card |
| Gunometer | Suggestions after the result | ❌ pending (G-MAP) | S10.09 | our drafts removed; dashed Slot |
| Gunometer | Offer screen | ✅ title + intro | S08.01–02 | Gunometer intro, Wisdom/Profile rows |
| Sangha | Upcoming events | ❌ none delivered; decision: show only real events, no registration | S42.04, S-EVENT, S-REG | ✅ samples hidden, section hidden when empty, info-only event page with Share |
| Sangha | Weekly classes | ✅ removed by decision (S-EVENT) | S11.13, S49.07 | class rows, RSVP and reminder removed |
| Sangha | Ashram city | ❌ | — | slot stays |
| Sangha | Event photos | ❌ | — | — |
| Sangha | Yuva Chetana | ✅ what it is + what we do; photo pending | S49.03–05 | programme page |
| Sangha | Bala Chetana | ✅ what it is + what we do + parent note; ages/schedule/fee: "no fixed fee/schedule" (PRG-FIELDS); photo pending | S50.03–07 | programme page |
| Sangha | Dhyanodaya | ✅ what it is + what we do; photo pending | NEW-02.03–05 | programme page |
| Sangha | Programme photo size / names & Devanagari | ✅ names and Devanagari confirmed as ours | S49.02, S50.02, NEW-02.02 | unchanged |
| Sangha | Sangha intro | ✅ | S42.02 | Sangha tab |
| Seva | Adhyaya / Āyuri / Bhaṇḍāra / Samṛddhi | 🟡 names, taglines, introduction, "our contribution", Donate CTA. Team names, verified impact, original photos pending | NEW-04…07 | `fixtures.vibhagas` (`about`, `contribution`), seva sheet |
| Give | UPI ID and payee name | ❌ | S56.02 pending | — |
| Give | 80G receipts | ❌ | S54.09, S60.04 pending | all 80G display hidden until confirmed |
| Give | Causes | ✅ confirmed (same five) | S54.04 | unchanged |
| Give | Suggested amounts | ✅ **removed** (S54.07, GIVE) | — | `donationPresets: []`, amount field only |
| Give | Monthly giving at launch | 🟡 "One-time / Monthly donation" approved; mandate/provider pending (GIVE-AUTO) | S54.03 | Give screen labels |
| Give | Title, intro, thank-you, failed | ✅ | S54.01–06, S57.01–03, S58.01 | Give / result screens |
| Give | Receipt copy (new copy, owner approved 12 Dec) | ✅ "Download receipt", "Your monthly donation", "Manage monthly donation" / "View receipts", "Donation receipts" | S57.04, S59.01/03, S60.01/03, S14.11 | result, monthly donation, receipts, Profile; mock download saves a sample receipt; SMS claims removed (channel pending) |
| About | About text | ✅ | S13.01–06, S13.10 | About screen (title, intro, vision, three values, signature) |
| About | Ashram photo | ❌ | S13.11 | slot |
| About | Milestones | ✅ **replaced by cumulative impact** (ABOUT): 6+ countries, 20,000+ youth, 1,500+ faculty | S13.07–09 | About screen |
| About | Introduction to Mahamuni | ❌ | S12.05 | slot; our "every teaching in this app…" sentence removed |
| About | Mahamuni's title line | ❌ still "to confirm" | S12.04 | unchanged |
| About | Portrait | ❌ pending | S12.06 | unchanged |
| About | Lineage names and years | ❌ | S12.05 | slots |
| About | Lineage page title | ✅ "Most Venerable Mahamuni Sritha Mahagatha", "Guru Paramparā" | S12.01–02 | Lineage screen |
| About | Contact details | ❌ | S13.12 | slots |
| About | YouTube / podcast / WhatsApp links | ❌ | — | unchanged |
| About | Share link address | ❌ | S23.03, S16.04 pending | unchanged |
| Wording/legal | Privacy policy, terms | ❌ | NEW-10.01–02 | — |
| Wording/legal | Guardian consent wording | ❌ | S07, NEW-10.03 | unchanged draft |
| Wording/legal | Welcome / first-open screens | 🟡 Welcome title/intro approved, rest "new copy for review" | S01–S06 | not applied in this PR (onboarding screens unchanged except riddle) |
| Wording/legal | Sign-in wording | 🟡 S44.01–02 approved | S44 | sign-in sheet body |
| Wording/legal | Deleting an account | ❌ | NEW-10.04 | — |
| Store | Listing text / icon / screenshots | ❌ | — | — |
| Decisions | D-23 Mandala rules | ✅ decided: 40 consecutive days, repeats add nothing, miss a day → restart Day 1 (cutoff/early end still open) | 06 | ✅ built: `mandalaRule` in `convex/lib/logic.ts`, tests for restart and completion |
| Decisions | D7 Vākyam lights a lamp? | ✅ decided: **no** | 06, S37.04–07 | separate silent Mananam timer `/mananam/[id]` of the Vākyam's minutes; records no lamp |
| Decisions | D8 guests practise / Gunometer | 🟡 guest practice still pending; **Gunometer needs sign-in** (D8-G) | 06, S08.03–05 | ✅ gate built |
| Decisions | 24 or 25 questions | ❌ still open | G-COUNT | — |

## Alpha (owner, 12 Dec 2026)
Everything delivered is shown for team review, drafts included: all 18 parvas and 100 episodes, all 60 riddles,
with their Sanskrit and verse numbers. Episodes and riddles show a "Draft for review" line with the workbook status.

## Also applied (approved copy with no request item)
Home greeting "Samatha Bandhu" + "A day to live consciously" (S11.01–02); Wisdom intro (S17.02); Mahābhārata title and
description (S34.01–02); Yuva Chetana invitation + "Join Yuva Chetana" on series and episode pages (S34.03–04, S35.01–02);
Vākyam attribution "Most Venerable Mahamuni Sritha Mahagatha" (S37.03); Profile and sign-in lines (S14.02–03, S14.09, S44.02).

## Still missing from the content team
Guided audio; Dhyanbhaari instructions; episode illustrations, series covers, programme/seva/ashram/event photos; quiz
questions and summaries for episodes (and the length decision: ~95 vs ~1,500 words); Gunometer question bank confirmation
(24/25) and per-guṇa recommendations; real events and the ashram city; seva team names and verified impact; UPI ID, payee
name, 80G status, receipt method; Mahamuni's introduction, title line, portrait approval, all seventy lineage names; contact
details, official links, share-link domain; privacy policy, terms, guardian consent wording, account-deletion wording; store
listing; descriptions for Rāmāyaṇa, Pāśupata Śaivism, Indian Knowledge Systems; reviewer name and date for every Vākyam;
Sanskrit/verse check for all riddles and episodes; file 05.

## Round three (12 Dec): flows as delivered
Programme pages = intro, what we do, Register → common form (NEW-03, PRG); enrolment/fee/schedule screens removed (S51–53).
"Apply to Join the Community" → NEW-01 form (S-COM, confirmed). Event registration and RSVP removed (S-REG).
