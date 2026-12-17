# Mahagathe app — agent & contributor guide

React Native (Expo SDK 58, Expo Router, TypeScript) app for the Mahagathe Foundation.
Spec: `docs/PRD-v0.3.txt` (PDF beside it). Target design: `docs/design/` (see below).
Auth: Clerk (phone OTP). DB/backend: Convex. Same stack as the sibling Saptagita app
(`../sapta-gita`, read-only reference).

## Goal of the current milestone

_Design v1 is locked (2 Dec 2026). Next: wire Convex and Clerk end to end, add real content and images, screen by screen._

Build **v17**: an Expo Go–viewable app that matches `docs/design/v17/` closely, in **light and dark mode**, with the whole flow working: first-open onboarding, Home, Practice and Player, Wisdom, Gunometer, Sangha, events, programmes, Give and Profile. It must run with **zero keys** (mock mode). Convex and Clerk switch on only when env keys exist. Content arrives later, screen by screen. Until then, unknowns render as dashed `Slot` placeholders.

## Design source of truth

**Current target: Design v1 (locked 2 Dec 2026).** Read **`docs/design/v1/README.md`** first. The owner approved it on an iPhone in both light and dark mode.

- The running app is the source of truth: `src/theme/tokens.ts` and `src/components/ui/v17`. Reference screenshots are in `docs/design/v1/screens/{light,dark}_*.jpg`.
- For screen layout and copy, `docs/PRD-v0.6-v17.md` and `docs/design/v17/` still apply. Where they differ from v1 on colour, dark mode, eyebrows or the Home date line, v1 wins.

Rules:
- One frame on every screen: emblem + wordmark, maroon (light) or white (dark) titles, red buttons, red lamps, maroon avatar.
- Light: a soft place halo, with the ground faintly tinted toward the place. Dark: true black with neutral grey cards. **Never tint dark surfaces per place.**
- A place shows through its accent only: Home red, Practice indigo, Wisdom saffron, Sangha green. Never recolour buttons per place.
- Home's main button looks the same in both modes. No all-caps eyebrows. No date line on Home.
- Use only the shared parts in `src/components/ui`. No one-off sizes, radii or colours in screens.
- Naming is binding: never "Gurudev" (use "Venerable Mahamuni" everywhere in app text, "Venerable Mahamuni Sritha Mahagatha" for the full name; never "Most Venerable"; quoted originals stay unchanged), never "Mahagate" (use "Mahagathe Ashram").

v17 (`docs/design/v17/`), v14, v12 and the v3 notes are kept for history and layout reference.

## Code layout & rules

```
src/app/            routes only (Expo Router). Keep screens thin; compose from features.
src/features/<x>/   screen-specific components (home/, wisdom/, sadhana/, sangha/, profile/, onboarding/)
src/components/ui/  shared primitives: AppText, Button, Icon, Card, Chip, RedFeature, SandBand, Screen, DetailHeader, TabBar
src/theme/tokens.ts every colour (light + dark), font, radius. Never hard-code a hex in a screen — add a token. Read colours through useTheme().
src/data/           THE DATA CONTRACT: hooks.ts + types.ts. Screens import only from '@/data'.
src/providers/      AppProviders (Clerk/Convex go here, gated on env)
convex/             Convex backend (schema, functions, seed)
```

- **Icons**: `<Icon name=…/>` has every icon path from the mocks. Add missing ones there with the exact path. No emoji, no icon fonts.
- **Fonts**: select by family (`fonts.serifSemibold`), never `fontWeight`, so Android renders correctly.
- **Data**: query hooks return `undefined` while loading (show a loading state), `null` for none (show an empty state). Do not import fixtures/mockStore from screens.
- If a screen needs data the contract lacks, add it to `src/data/types.ts` + `hooks.ts` (mock impl) in your PR and say so in the PR body — the backend thread mirrors it in Convex.
- **Guests** can use Home, Practice, Wisdom and the riddle. Registering, enrolling, monthly giving and syncing lamps open the `/sign-in` sheet and return to the action afterwards (PRD v0.6 §4). `/welcome` is first launch only.
- Accessibility: real touchables with `accessibilityRole`/`accessibilityLabel`, ≥44pt targets, never colour alone.
- Content is placeholder until approved (PRD D-21) — keep `[placeholders]` as in the mocks; invent no claims (C-7).
- Expo changes every SDK: check versioned docs `https://docs.expo.dev/versions/v58.0.0/` before using an Expo API.
  Install packages with `npx expo install <pkg>` only. Only libraries bundled in **Expo Go** (no custom native code).

## Commands

```bash
npm install
npx expo start            # scan QR with Expo Go
npx tsc --noEmit          # typecheck — must pass
npx expo lint             # lint — must pass
CI=1 npx expo export --platform web --output-dir /tmp/mg-web   # bundling smoke test
```

Visual check: `npx expo start --web` (or the export above + any static server) and screenshot at
390×844 with headless Chrome; compare to `docs/design/v17/light/screens/` and `dark/screens/` (check both modes).

## Git workflow (mandatory)

- `main` — stable. `release/0.1.0` — integration branch for this milestone.
- Work on `feature/<short-name>` cut from the latest `release/0.1.0`.
- Open a PR **into `release/0.1.0`** (never into main). PR body: what changed, screenshots of
  each screen next to the mock screenshot, any contract (`src/data`) changes, test notes.
- Rebase on `release/0.1.0` before requesting review; resolve conflicts yourself.
- A reviewer (Opus) reviews every PR; the orchestrator merges after approval. Do not merge your own PR.
- Stay inside your assigned files/folders. Shared files (`src/components/ui`, `src/theme`, `src/data`)
  may get small additive changes — never rename or remove existing exports.
- Commit messages end with `Co-Authored-By: <your model> <noreply@…>` as your harness instructs.
