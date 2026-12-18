# Release 1 feedback: requirement traceability

Source: `Mahagathe_App_Release_1_Development_Requirements.docx` (13 Dec 2026, 76 requirements, D01–D08) and the team's feedback notes.
Screenshots in this folder come from the zero-key web build at 390 × 844, light mode.

## Decisions recorded

On 13 Dec 2026 the product owner adopted the analyst's recommendation for every open decision. The team can still change any of them.

| ID | Decision applied |
|---|---|
| D01 | Mananam is removed entirely. The Guru Vākyam and "What it means" stay. |
| D02 | A sitting is the guided audio (about 7 min) followed by silent practice, 15 min in all. The lamp lights at 15 practised minutes. |
| D03 | Save is shown to signed-in readers only, for both episodes and Vākyams, and so is Saved. |
| D04 | Today's word appears on Home. Wisdom lists the earlier ones. The "All N Vākyams" link is removed. |
| D05 | One reading reminder a day, at a time the person chooses, 7 PM by default. |
| D06 | The age text is removed from Yuva Chetana. Any eligibility rule stays with the team. |
| D07 | Reading resumes at the same episode and position. A finished episode resumes at the next one. |
| D08 | Tooltip text: "Samatha is a state of inner balance and equanimity, remaining steady in awareness through the changing circumstances of life." |
| Access | Explorers (no account) can read episodes 1–3, cannot play Samatha Meditation, and see no Mandala. |
| Naming | The brief's "Gurudeva portrait" stays "Most Venerable Mahamuni" in the app. Only the photo will change. |

## Status

"Done" means built and checked in the web build. "Waiting" names what is still needed.

| ID | Status | Where |
|---|---|---|
| ONB-01 | Done: new age-step wording | `onboarding/AgeScreen.tsx` · `02_age.jpg` |
| ONB-02 | Done: "Free." removed | `onboarding/WelcomeScreen.tsx` · `01_welcome.jpg` |
| ONB-03 | Done: link now reads "What is Mahagathe?" | same |
| ONB-04 | Done: the link opens About, which leads with the Foundation introduction | `about/AboutScreen.tsx` |
| HOM-01 | Done: "Samatha" on the first line | `home/HomeView.tsx`, `TabHeader` `titleAfter`/`title2` · `03_home_guest.jpg` |
| HOM-02 | Done: "[Name] Bandhu" on the second line, never "Bandhu Bandhu" | `greetingLines()` · `34_home_member.jpg` |
| HOM-03 | Done: an info button opens a sheet that can be closed (D08) | `04_home_samatha_tip.jpg` |
| HOM-04 | **Waiting on the approved portrait** | `components/ui/Portrait` |
| HOM-05 | Done: Home and Wisdom read the same resume card | `useContinueReading` · `35_home_member_scrolled.jpg`, `43_wisdom_member.jpg` |
| HOM-06 | Done: "Start Episode 1" or "Continue Reading" | same |
| GV-01 – GV-03 | Done: the Practise Mananam button, the timer route and screen, and the duration copy are removed | `wisdom/v17/VakyamScreen.tsx`, `WisdomTab.tsx`; `mananam/[id]` deleted |
| GV-04 | Done: "Source and report" is hidden | `08_vakyam_guest.jpg` |
| GV-05 | Done: source fields are kept in the data and in Convex | `Vakyam.source` unchanged |
| GV-06 | Done: Vākyam text and meaning are unchanged | — |
| GV-07 | **Waiting on the approved portrait** | — |
| MHB-01 / 02 | Done: each episode is split into 2–3 paragraphs of whole sentences, and no word changes (tested on all 100) | `data/paragraphs.ts`, fixtures and seed · `09_episode1_guest.jpg` |
| MHB-03 | Done: Previous Episode and Next Episode buttons, which also cross parvas | `EpisodeScreen.tsx`, Convex `previousEpisodeId` |
| MHB-04 / 05 | Done: progress is saved on the phone (Explorers, mock mode) or in Convex (members) and survives reopening the app | `data/readingDevice.ts` |
| MHB-06 | Done: same as HOM-05. Reading episodes 1 and 2 resumes at episode 3 | Convex test |
| MHB-07 / 08 | Done: Previous is off on the first episode, Next on the last | — |
| MHB-09 / 10 | Done: episode 4 onward shows the sign-in invitation. Convex withholds the text from Explorers, including through the season list | `10_episode4_guest.jpg`, `11_series_guest.jpg`, Convex test |
| MHB-11 | Done: after sign-in, the phone's progress is sent to the account once | `hooks.live.ts` `useSendDeviceReading` |
| MHB-12 | Done (D03) | — |
| NOT-01 – 03 | Built 17 Dec 2026, still to be confirmed on a phone. The phone schedules one daily reading reminder (7 PM unless changed) and the message follows the reading place. No push server | `data/reminderPlan.ts`, `features/reminders/ReminderSync.tsx` |
| NOT-04 | Done for the link. Explorers past episode 3 are sent to the sign-in invitation | `readingReminderMessage()` |
| NOT-05 | Built 17 Dec 2026, still to be confirmed on a phone. The phone asks once on Home. Without permission nothing is scheduled, the switches show off, and turning one on opens the phone’s settings | `data/notifications.ts` |
| NOT-06 | Done: no Mananam reminder exists | — |
| ACC-01 | Done: the player, checklist, done screen and Mandala need an account (direct links too). Convex audio already required one | `signin/MembersOnly.tsx` |
| ACC-02 | Done: Explorers see the practice information | `30_practice_guest_fixed.jpg` |
| ACC-03 | Done: "Sign In to Begin" on Home and Practice | `03_home_guest.jpg`, `32_signin_practice.jpg` |
| ACC-04 | Done: no lamps for Explorers on Home, Practice, Profile or the Mandala route | — |
| ACC-05 | Done (MHB-09) | — |
| ACC-06 | Done for episodes in Convex. Audio and Mandala were already account-only | `convex/itihasa.ts` |
| ACC-07 | Done: sign-in returns to the episode or the practice checklist | `33_after_signin_checklist` |
| PRA-01 | Done (ACC-04) | — |
| PRA-02 | Done: the first lamp lights only after a full sitting | — |
| PRA-03 / 04 | Done in the app: time counts only while playing, a silent phase follows the guidance, and ending early lights nothing. **Backend check of sitting length is a follow-up** (see below) | `PlayerScreen.tsx` · `38`–`41` |
| PRA-05 – 07 | Done: one lamp a day, 40 in a row, restart after a missed day (D-23, PR #33) | — |
| PRA-08 | Done: "Current phase: Samatha Meditation" | `37_practice_member_scrolled.jpg` |
| PRA-09 | Done: "Every day, dedicate some time to yourself." | `36_practice_member.jpg` |
| PRA-10 | Done: two-line introduction | — |
| PRA-11 | Done: Mananam removed from the Mandala rules | `practice/copy.ts` |
| WIS-01 | Done | `06_wisdom_guest.jpg` |
| WIS-02 | Done (HOM-05) | — |
| WIS-03 | Done (D03) | — |
| WIS-04 | Done: flower, briefcase, people and signpost icons | `Icon.tsx` |
| WIS-05 / 06 | Done (D04) | — |
| WIS-07 | Done: "All series" removed | — |
| WIS-08 | Done: "What is free" removed from About and from the Wisdom row | `17_about_bottom.jpg` |
| PRO-01 | Done: the avatar alone | `headers.tsx` |
| PRO-02 / 03 | Done: Age group is editable for Explorers and members | `46_age_sheet.jpg` |
| PRO-04 | Done: saved to the account and to the phone | — |
| PRO-05 | Done: an under-18 band goes on to guardian consent and returns to Profile | `47_after_minor_band.jpg` |
| ABT-01 – 04 | **Layout done; waiting on verified details.** Website, YouTube, Instagram, Facebook, WhatsApp, email and phone show dashed slots until confirmed | `17_about_bottom.jpg` |
| SAN-01 / 02 | Done: button labels wrap inside the button instead of running past its edge | `v17/controls.tsx` · `18_sangha.jpg` |
| SAN-03 | Done (PR #33 community form) | — |
| PRG-01 | Done: "For young people." | `19_yuva.jpg` |
| PRG-02 / 03 | Done: unchanged | — |

## For the IT Head (before QA sign-off)

- **Sitting time.** Time counts only while the player is playing. Locking the phone or leaving the app can pause JavaScript timers, so that time is not counted. Pause, background, offline and day-boundary rules still need a decision (brief §07).
- **Backend sitting length.** `mandala.completeToday` does not yet check that 15 minutes passed. A `startSitting` record plus a minimum-duration check is the proposed follow-up.
- **Notifications.** Daily reminders are scheduled on the phone. Announcements sent by the team would need a push service (Firebase keys and a sending tool).
