# v17 foundation QA

`/dev/v17` is an unlinked, interactive gallery. Import the new parts from
`@/components/ui/v17` and the theme hook from `@/theme/ThemeProvider`.
The existing v14 exports and live tabs layout are preserved.

Appearance defaults to the phone, with Light / Dark / Phone controls in the gallery.
The device preference persists in localStorage on web and SecureStore on native,
with an in-memory fallback. AppProviders supplies the theme in mock and live mode.
No data-contract changes or new packages were needed. `app.json` now permits the
system appearance, and the theme provider owns the app status-bar style.

Validation used the installed Node 22.18.0 (the shell's Node 20 is below Expo 58's
CLI requirement):

- `npx tsc --noEmit`: exit 0, no diagnostics.
- `npx expo lint`: exit 0, no diagnostics.
- `CI=1 npx expo export --platform web --output-dir /tmp/mg-web-v17f`: exit 0.
- Headless Google Chrome: appearance persistence, system light/dark changes,
  selected option/tick, input editing/locking, switches, stepper, lamp count,
  tab selection, sheet input/dismissal, trailing header action and 44pt touch targets.
- No browser console errors or warnings.

`gallery-light.png` and `gallery-dark.png` use a 390×844 CSS-pixel viewport and
show the entire 390×6189 gallery. Each image assembles eight viewport captures:
Chrome's single full-page capture omitted some SVG-backed Player hall contents.
Only the capture-time scroll container/ancestors were expanded; component widths,
styles and the viewport remained unchanged. The system sheets are wide reference
boards; this gallery presents their parts in one mobile column.

The halos use SVG object-bounding-box gradient coordinates inside an ellipse to
preserve the exact 560×430 radii and −90pt centre on native and web. SVG `rx`/`ry`
gradient attributes alone do not work in Chrome. Player hall colours are identical
in the two captures.

T delegates to the existing AppText. This checkout has no separate exported iOS
baseline helper. Native iOS/Android and Expo Go rendering were not device-tested.
