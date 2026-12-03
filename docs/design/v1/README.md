# Design v1: locked 2 Dec 2026

The owner approved this on an iPhone, in light and dark mode, after testing it in Expo Go. It is the baseline the app builds on from here: Convex and Clerk, real content, images.

**The running app is the source of truth.** `src/theme/tokens.ts` and the shared parts in `src/components/ui/v17` define it. The screenshots in `screens/` are taken from the web build at 390×844 @2x. The v17 mocks in `docs/design/v17/` still describe the layout, but where they differ from v1 on colour, dark mode, eyebrows or the Home date line, v1 wins.

![Overview: light above, dark below](overview.jpg)

## The rule
Each place tints its room, strongest at the top, and the frame never changes. In dark mode, a place shows only through its accents.

## The frame (both modes, every screen)
- Emblem plus the "Mahagathe" wordmark in the header. The wordmark image includes the tail of the "g" and hangs below its layout box.
- The avatar disc is maroon: light `#4C1515` / `#FFFFFF`, dark `#4A2A24` / `#FFD9CF`.
- Titles are maroon `#4C1515` in light and white in dark.
- Buttons are red: `#C20000` in light, `#D21A12` in dark. Never recolour a button per place.
- Home's main button looks the same in both modes: white or cream with red text. Only the card shade changes: red in light, maroon in dark.
- Eyebrows are sentence case, 14 pt semibold, in the meta colour (or in the place accent where noted below). No all-caps labels.
- Home has no date line.

## Light mode
- The ground is cream. A soft halo in the place colour sits at the top, and the ground below it tints faintly toward the place: Home `#FBF7F5`, Practice `#F7F7FB`, Wisdom `#FBF8F1`, Sangha `#F6F8F4`.
- Cards are white with a `#E8E2D8` hairline.

## Dark mode
- True black: ground `#000000`, cards `#1C1C1E`, hairline and fill `#2C2C2E`, option border `#3A3A3C`.
- Text: titles `#FFFFFF`, body `#F2F2F2`, secondary `#A1A1A6`, faint `#6C6C70`.
- No halo, no gradient, and **never a per-place tint on surfaces.** A tinted dark mode was tried on the phone and was unreadable, because the cards and the ground merged.
- Selected options and chips get a red wash with a 2 pt `#FF7A6B` border. Toggles are `#E0352B` when on.

## Place accents
| Place | Light | Dark | Where it shows |
|---|---|---|---|
| Home | `#C20000` | `#FF8A7A` | Lamps on the feature card, the halo (light) |
| Practice (indigo) | `#28348A` | `#A3AEF7` | Unlit lamps, the step dot, "See your Mandala", "You're practising this", the lock dot, the reminder icon |
| Wisdom (saffron) | `#A4500C` | `#F59E42` | Search icon, the word-of-the-day label, Devanagari marks, the Saved icon, "Continue reading", the active series |
| Sangha (green) | `#2F6A33` | `#93CC92` | Date tiles, "The next gathering" |

- Lit lamps are always red, with a soft glow in dark. They turn white only on the light red Home card.
- "You're going" uses the text colour, not green.

## Not yet decided
- Real images replace the dashed `ImageSlot` placeholders as content arrives.
- The step dot number uses the base dark ground.
- Skeletons use one neutral colour.
