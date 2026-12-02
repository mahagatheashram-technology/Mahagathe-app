# Mahagathe app · PRD v0.6 · v17 design (LOCKED, 1 December 2026)

v17 replaces v14 as the build target. Light and dark mode are both locked. Where v17 and older docs disagree, **v17 wins**.

- Light screens: `docs/design/v17/light/screens/*.jpg` (2×, 390 pt wide) and `light/mocks/*.html` (exact inline styles).
- Dark screens: `docs/design/v17/dark/screens/*.jpg` and `dark/mocks/*.html`.
- System sheets: `docs/design/v17/system-light.png`, `system-dark.png`.
- Full documents: `docs/design/v17/Mahagathe-v17-light.pdf`, `Mahagathe-v17-dark.pdf`.
- The generator `docs/design/v17/generator/fb.py` (with `g15base.py` beside it; run `python3 fa.py fp.py fs.py` from that folder, `MG_DARK=1` for dark) is the source of truth for every size and colour. If a mock and this doc disagree, `fb.py` wins.

Naming rules N-1…N-5 from PRD v0.5 still bind. Never "Gurudev": use "Mahamuni", or "Most Venerable Mahamuni" on first introduction. Never "Mahagate": use "Mahagathe Ashram". No events on Home. Practice is meditation only. Invent no content.

---

## 1. The idea

One Mahagathe frame on every screen, with four **places** told apart only by a soft light at the top. The light's colour is taken from the emblem.

| Place | Light (from the emblem) | Accent, light mode | Accent, dark mode |
|---|---|---|---|
| Home | red flowers `rgb(232,40,40)` | `#C20000` | `#FF8A7A` |
| Practice | sky, deepened to royal indigo `rgb(52,82,226)` | `#28348A` | `#A3AEF7` |
| Wisdom | gold ribbon `rgb(232,158,36)` | `#8A5410` | `#E6B566` |
| Sangha | banyan green `rgb(64,140,64)` | `#2F6A33` | `#93CC92` |
| Profile and account | none (plain ground) | ink | cream |

Soft colours (date tiles, done ticks): light: home `#F6DCD8`, practice `#DFE3F5`, wisdom `#F5E6CB`, sangha `#DEEBDA`, none `#EFEAE2`. Dark: home `#3A1F1B`, practice `#232946`, wisdom `#382B17`, sangha `#1E3020`, none `#2B241D`.

**Halo:** a radial gradient, ellipse 560×430 pt centred 90 pt above the top edge. It runs from alpha `a` at the centre, to `a2` at 45%, to 0 at 75%.

| Place | `a` / `a2`, light | Dark mode |
|---|---|---|
| Home | .13 / .05 | ×.85 / ×.70 |
| Practice | .30 / .12 | ×.85 / ×.70 |
| Wisdom | .32 / .12 | ×.85 / ×.70 |
| Sangha | .24 / .09 | ×.85 / ×.70 |

Build it with `react-native-svg` `RadialGradient`, absolutely positioned behind the header. It scrolls away with the content.

**The place accent is used only for quiet accents:** date tiles, ticks, numbered step dots, progress, unlit lamp outlines, "You're going", "Continue reading". **Never for buttons.** Buttons are Mahagathe red everywhere.

**The Player is the only solid-colour screen** (eyes closed). It is night indigo: a radial gradient `#34408C → #2B3160 → #1F2347`, with white text, a white round button with a red icon, and a lamp `#FF5A4A`. The Player is identical in light and dark mode. The after-practice screens use the same treatment.

## 2. Tokens (light / dark)

| Token | Light | Dark |
|---|---|---|
| ground | `#FBFAF7` | `#17130F` |
| card | `#FFFFFF` | `#221C16` |
| hairline | `#E8E2D8` | `#3A3027` |
| title (Eczar headings) | `#4C1515` (wordmark maroon) | `#F4E6D6` |
| text | `#2A1E14` | `#F1E8DA` |
| meta | `#6A5E54` | `#BFAE96` |
| faint | `#978B80` | `#8E806F` |
| fill (pills, Back, You) | `#F1ECE4` | `#2B241D` |
| option border | `#D9D0C4` | `#4A3E31` |
| selected fill / text | `#2A1E14` / `#FFF` | `#F1E8DA` / `#17130F` |
| action red (button fill) | `#C20000` | `#C20000` |
| red text, errors, active tab | `#C20000` | `#FF7A6B` |
| lamp red | `#F60000` | `#F60000` |
| terracotta (Devanagari marks, eyebrows) | `#9C3D22` | `#E39A7E` |
| disabled button | `#E2D9CF`, faint text | `#3A3027`, faint text |
| toggle off | `#CFC6BA` | `#4A3E31` |
| skeleton | `#EFEAE2` | `#2B241D` |
| feature block (Home only) | gradient `#CC0000 → #9A0A0A` | same |

- Dark mode follows the phone (`useColorScheme`), with an Appearance setting in Profile: Follow phone / Light / Dark.
- The wordmark has a cream variant for dark mode: `assets/brand/mahagathe-wordmark-dark.png`.
- Share images stay light in both modes.

## 3. Type, spacing, parts (binding; see the system sheets)

- **Type steps:** 12.5 eyebrow/caption · 14 meta · 16 body · 18 lead and reading · 22 section/card title · 28 page title · 34 display (at most one per screen).
  - Eczar (serif) only for the 22, 28 and 34 titles, the day's word (22, weight 500) and reading text (18, line height 1.72).
  - Everything else is Mukta. Select weight by font family, never `fontWeight`.
  - Keep the iOS Eczar baseline fix from PR #21 in AppText.
- **Spacing:** side gutter 20 · gap between cards 12 · 28 above a section title · card padding 16 · bottom action area 20 pt sides, 34 pt bottom, 10 pt between buttons.
- **Buttons:**
  - Large: 52 pt, full width.
  - Small: 44 pt, inline, padding 16.
  - Text: 44 pt.
  - All buttons have radius 12.
  - Primary is a red fill with white text. Secondary is a 1.5 pt ink outline. Tertiary is text only. "See more" links are underlined.
  - On the red feature block and on the indigo Player, the primary button is white with red text.
- **Cards:** card colour, 1 pt hairline, radius 20, padding 16.
- **List rows:** at least 60 pt, padding 12/16, with a 34 pt lead slot (icon, Devanagari mark or avatar), title 16/600, meta 14, and a chevron.
- **Options and inputs:** 52 pt, radius 12, 1.5 pt border. A selected option uses the selected fill **and a tick glyph**.
- **Chips:** 44 pt, fully rounded. A selected chip has a tick.
- **Sheets:** radius 22, a grabber of 40×5, padding 20/34, a dim of `rgba(20,12,8,.45)`.
- **Toggles:** 52×32. On = text colour, off = toggle-off token.
- **Date tile:** 56 wide, radius 12, place-soft background, place accent text.
- **Headers (only three kinds):**
  1. **Tab:** emblem (40 pt) + wordmark (17 pt) on the left, the "You" pill on the right, the page title (28) below. An optional meta line goes between them (Home: the date).
  2. **Detail:** Back pill (44 pt) on the left, emblem (34 pt) on the right. Reading screens put Save / Aa in the emblem's place.
  3. **Focused flow:** close or back circle on the left, emblem centred, an optional right action (Skip).
- **Hero photo pages** (Event, Bala Chetana, Lineage): photo 220 pt tall, with the Back pill and emblem on cream circles over it.
- **Tab bar:** 80 pt, ground background, hairline on top, active tab = red text token, others faint.
- **Lamps:** 40 dots on a ring. Lit = lamp red; unlit = place accent outline at .45 opacity. A count numeral in Eczar sits in the centre.

## 4. Screens and routes

Names match the files in `docs/design/v17/light/screens/` (the `F_` prefix is dropped). (N) marks a screen new in v17. HomeNight and EpisodeNight are the light-set previews of dark mode; the dark folder is the full reference. ShareQuestion, ShareAnswer and GunaCard are images made with `react-native-view-shot` and handed to the share sheet; they stay light in both modes.

Mock frames include the tab bar, and their 54 pt top padding stands in for the status bar. In the app the tab bar is the real navigator and the status bar area is the device's.

### Route migration from v14
- Rename: `donate` → `/give`, `parampara` → `/lineage`, `pathway/[id]` → `/programme/[id]`, `setup` → `/onboarding/*`, `gunometer/index` → `/gunometer/result`.
- `sign-in.tsx` becomes a folder: `sign-in/index` (sheet), `sign-in/code`, `sign-in/merge`.
- `events` becomes Sangha's "Full calendar" list; single events move to `/event/[id]`.
- Retired in v17 (delete with their screens, or keep as redirects to the nearest v17 screen): `teachings`, `seva`, `vibhaga/[id]`, `wisdom-theme/[theme]`. Seva cards on Sangha open a Slot until the vibhāga pages are designed.
- Guests (no account) can use Home, Practice, Wisdom and the riddle. Actions that need an account (registering, enrolling, giving monthly, syncing lamps) open the `/sign-in` sheet and return to the action afterwards.

### First open
| Screen | Route | Place | Notes |
|---|---|---|---|
| Welcome | `/welcome` | home | First launch only. Start → FirstRiddle. "I have an account" → sign in. "Who runs Mahagathe?" → About |
| FirstRiddle / FirstRiddleAnswer / FirstRiddleWrong | `/onboarding/riddle` | home | Skip is always there |
| Name | `/onboarding/name` | none | Optional |
| Age | `/onboarding/age` | none | Bands only; under 18 → Consent |
| Consent | `/onboarding/consent` | none | "Do this later" is allowed |
| GunaInvite | `/gunometer/intro` | wisdom | Begin → quiz; "Not now, go to Home" |
| GunaQuestion | `/gunometer/quiz` | wisdom | 24 items from `src/features/gunometer/lib/questions.ts` |
| GunaResult | `/gunometer/result` | wisdom | First run: "Continue to Home" |
| HomeFirstDay | `/(tabs)` | home | State of Home with no lamps |

### Signing in (only when needed)
| Screen | Route | Notes |
|---|---|---|
| SignIn | `/sign-in` (sheet) | Opened by actions that need an account; returns to them after |
| Otp / OtpWrong (N) | `/sign-in/code` | |
| Merge (N) | `/sign-in/merge` | When a guest phone and an account both have lamps |

### Home
`/(tabs)/index`. States: Home, HomeLoading (N), HomeWrong, HomeDone, HomeFirstDay. HomeNight is Home in dark mode.

- Red feature block (today's practice) → `/practice/checklist` or the Player.
- Mahamuni's word → `/vakyam/[id]`.
- Riddle card → reveal in place; "Challenge a friend" and "Share the answer" → share sheet with the card image.
- Continue reading → episode.
- Friend landing (N): deep link `/riddle/[date]?from=[name]`. The riddle is playable without an account.

### Practice
| Screen | Route |
|---|---|
| Practice / PracticeFirstDay | `/(tabs)/practice` |
| Mandala / MandalaFirst | `/mandala` |
| Checklist (N) | `/practice/checklist` (skippable; "Skip next time" is stored) |
| PlayerPrePlay | `/player/[id]` (first 3 practices only) |
| PlayerPlaying / PlayerPaused / PlayerOffline (N) | `/player/[id]` |
| AfterPractice | `/practice/done` (first lamp: reminder offer; asks for notification permission only after "Yes") |
| AfterPracticeReturning | `/practice/done` (lamp 2 onward) |

### Wisdom
| Screen | Route |
|---|---|
| Wisdom | `/(tabs)/wisdom` |
| Mahabharata | `/series/[id]` |
| Episode1 / EpisodeNight | `/episode/[id]` |
| Vakyam | `/vakyam/[id]` |
| SearchStart / SearchResults / SearchNone | `/search` |
| Saved | `/saved` |
| Lineage | `/lineage` |
| About | `/about` |
| GunaReturning | `/gunometer/result?from=profile` |
| GunaRetake (N) | sheet |
| GunaCard | share image |

### Sangha
| Screen | Route |
|---|---|
| Sangha | `/(tabs)/sangha` |
| Event | `/event/[id]` |
| Register / RegisterChildren | `/event/[id]/register` |
| Registered | `/event/[id]/registered` |
| CancelPlace (N) | sheet |
| ClassGoing | sheet from Coming up |
| YuvaChetana / BalaChetana | `/programme/[id]` |
| EnrolChild / EnrolStep2 | `/enrol/[programme]` (2 steps) |
| EnrolDone / EnrolDonePaid (N) | `/enrol/[programme]/done` (fee unpaid and paid states) |

### Give (Sangha light)
| Screen | Route |
|---|---|
| Give / GiveFilled | `/give` ("Done" returns to wherever Give was opened) |
| UpiHandoff | sheet |
| GiveThanks / GiveFailed | `/give/result` |
| ManageGift | `/gift` |
| Receipts | `/receipts` |

### Profile (no place light)
| Screen | Route |
|---|---|
| Profile / ProfileFirstDay | `/profile` (the "You" pill in every tab header) |
| TimePicker | the native time picker in a sheet |
| DeleteAccount (N) | sheet |

## 5. Data contract additions (mock first, then mirror in Convex)

Add each to `src/data/types.ts` and `hooks.ts`, plus the mock implementation.

- `useOnboarding()`: `{ seen, name?, ageBand?, consent: 'none'|'pending'|'approved' }` with setters. `AgeBand = 'u13'|'13-17'|'18-24'|'25-39'|'40-59'|'60+'`.
- `requestGuardianConsent(phone)`.
- `useChecklist()`: items (strings from the content team; placeholders until then), `skipNextTime`.
- `usePracticeCount()` → `{ lit, total: 40, firstPractices: boolean }`. `usePlayerState()`, including offline.
- `useInvolvement()` → practice, reading, seva vibhāga, last and next dāna, membership, guna (Profile "Your part in Mahagathe").
- `usePlans()` → upcoming registrations and classes.
- `useReminders()` → daily practice, word and gatherings: time and on/off.
- `useRegistration(eventId)` → register, cancel. `useEnrolment(programmeId)` → feeState `'none'|'unpaid'|'paid'`.
- `useGift()`, `useReceipts()`.
- `deleteAccount()`, `signOut()`, `changePhone()`.
- `mergeGuest(choice)`.
- `useAppearance()` → `'system'|'light'|'dark'`.

## 6. Content

Content arrives later, screen by screen. Until then every unknown value shows as a dashed placeholder: the `Slot` component, with the label taken from the mock. Content still to come:

- checklist items;
- "Looking for help with…" topics;
- event cost and places left;
- programme copy;
- vibhāga names;
- practice length;
- the share-link domain;
- the UPI ID;
- city and registration;
- the Paramparā names.

## 7. Open decisions

- **D-23:** Mandala rules wording.
- **D7:** does practising with a Vākyam light the lamp? (Drawn as yes.)
- **D8:** may guests practise and take the Gunometer?
- **PRD fix:** the Gunometer has 24 questions in code, not 25.
