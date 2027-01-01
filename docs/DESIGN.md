# Design: ZIM Lead Beyond journal

**Source of truth: the ZIM Design System** (claude.ai artifact "ZIM Design System", built from the ZIM Brand Guidelines at brandcenter.zim.com). Colours, type, components, icons and the values strip come from it. Layout, screen structure and the voyage motifs (ship, route of ports, container ribs, compass, boarding pass) come from the approved mockup in `reference/`. Where the brand book is silent and a phone screen needs a rule, the value is marked **derived** below and in `src/styles/tokens.css`.

**Direction: a ZIM voyage.** Blue leads: white screens with ZIM Blue type, and ZIM Blue sections with white type. Square, confident and modular, like a container stack. Calm and precise; never cartoonish.

## Palette
- **Primaries (HEX fixed by the brand book):** ZIM Blue `#002D72`, ZIM Red `#93272C`, ZIM Cyan `#009CDE`, plus white. Never blend two primaries.
- **UI palette: Blue + Cyan + White** (brand palette 2). Cyan is for rules, progress, icons and focus rings, never body text.
- **ZIM Red** appears only where the brand puts it: the values strip, the red containers in the ship scene and container ribs, and the single "delete everything" confirmation (the system's highlight button, on white). Never red on ZIM Blue, and never red for errors.
- **Values strip:** purple `#8C4799`, orange `#FF9E1B`, red, green `#78BE21`, cyan, in unequal widths (5:6:4:6:5), 8px high on screen. It closes the welcome banner, every ZIM Blue header and the Journey pass.

## Tokens
All tokens live in `src/styles/tokens.css`, named as in the design system's `tokens.json`. The semantic set the components use:

| Token | Positive (white ground) | Negative (`data-theme="negative"`, ZIM Blue ground) |
|---|---|---|
| `--surface` | `#FFFFFF` | `#002D72` |
| `--surface-subtle` | `#E7E7E7` | `#1B3F78` (biscay) |
| `--ink` | `#002D72` (13.0:1) | `#FFFFFF` |
| `--ink-muted` | `#33548E` (7.5:1) | `#CCD5E3` pigeon post (8.8:1) |
| `--line` | `#ADBCD2` | `#33578E` (chambray) |
| `--action` / `--on-action` | ZIM Blue / white | white / ZIM Blue |
| `--link` | `#0070B4` (5.3:1) | `#66C4EB` cyan 60% (6.6:1) |
| `--accent` | `#009CDE` | `#009CDE` |
| `--focus-ring` | `#009CDE`, 2px, offset 2px | `#66C4EB` |

Set `data-theme="negative"` on a section to flip it; a white surface inside it (the pass ticket) sets `data-theme="positive"`. Text fields stay white on both grounds.

**Derived values:** placeholder text raven `#6C7583` (4.7:1); chip borders blue 60% `#6681AA` (4.0:1, so an unselected chip reads as a control); quiet panels in the icon library's soft blue `#EBF1F8` rather than grey, to stay inside the Blue + Cyan palette; the pass header band in biscay so it reads against the ZIM Blue margin; the ship hull `#001A45`.

Radius: `0` for full-bleed bands, `4px` (`--radius-sm`) for buttons, fields, tags, badges and port markers, `8px` (`--radius-md`) for cards and dialogs. Spacing: 4/8/12/16/24/32/48. Card shadow: `0 2px 8px rgba(0,45,114,.12)`.

## Type
- **Brand fonts are licensed and not bundled:** Magistral (English) and FB RoniBe (Hebrew). The stacks name them first, so they take over if NGG adds licensed web files.
- **Assistant** (`@fontsource/assistant`, Hebrew + Latin subsets, weights 400/600/700/800) is the design system's web and fallback font, and what participants see today.
- Kerning +10 (`letter-spacing: 0.01em`).
- Screen scale (derived by the design system): title 34/40 bold (welcome 40/44 extra bold); section title 24/30; card title 19/26; body 16/24; small 14/20; caption 12/16 bold, caps, 0.04em tracking.
- English eyebrows and captions use the caption style in capitals ("SESSION 1 · SETTING THE COURSE"), carry `dir="ltr"` and align with the Hebrew around them.

## Components
- **Buttons:** primary is a full-width 52px ZIM Blue block (white with ZIM Blue text inside a negative section); secondary is a 2px ink outline; highlight (ZIM Red) is used once, for the delete confirmation. Bold 16px, 4px radius.
- **Fields:** white, 1px blue 80% border, 4px radius, 48px tall. Errors appear in the helper line in ink with an alert icon.
- **Cards:** white, 1px `--line` border, 8px radius, a 40×4 cyan rule above a caps eyebrow, a bold title and a short body. No coloured side borders.
- **Tags:** blue 30% with ZIM Blue text; the cyan variant (cyan 40%) marks "for my manager".
- **Chips:** white with a blue 60% border; selected is ZIM Blue with white text (or the soft icon blue for focus values).

## Motifs (inline SVG and CSS, drawn in code)
- **Masthead** (every screen after Welcome): ZIM Blue; the white logo at 30px, a 1px chambray rule, then the program name in white bold capitals (15px, +8% tracking); below it the container ship in its `banner` crop, 104px tall, ship centred and the sea running past both edges; closed by the values strip. Screen headers below it are white (positive theme).
- **Container ship** (welcome banner and masthead): red and white containers only, never blue (ZIM Red, red 80%, wine berry, white, and Grey 20% for reefers in shade); a white bridge with ZIM Blue windows; a ZIM Red boot-top; an orange 60% sun; three sea layers in lochmara and cyan; the values strip below. The brand's banners are illustrated skies on ZIM Blue, and its title slide shows a ship riding the strip.
- **Route of ports** (My journey): square markers like container ends. ZIM Blue for open sessions (a ship glyph marks the current one), white with a blue 40% outline for locked ones, joined by a dashed blue 40% line.
- **Container ribs** (task rows): a 14px corrugated strip at the inline-end edge, one container colour per task: `red`, `red-light`, `wine` or `white` (set per task in `program.json`). Containers are red or white only, never blue; the white reefer is drawn in Grey 20% so it shows on a white card.
- **Compass** (values): ZIM Blue disc, white needle with a cyan north half.
- **Journey pass:** a white ticket on a ZIM Blue margin, a biscay header band with the white logo, a dashed tear line with notches, square ZIM Blue focus numbers, and the values strip along the bottom edge.
- **ZIM library icons** (`src/art/zim/`, unchanged files from the ZIM.com icon set, shown at 48–96px): a shield for the privacy line, a graph for the heat map row, a rosette for "all tasks done" (on a white disc, since it sits on ZIM Blue).
- **UI glyphs** (chevrons, close, camera, download): drawn to the system's rule, 1.5px stroke with round caps. No emoji.

## Logo
- `assets/zim-logo-white.png`: the white logo for ZIM Blue grounds. Heights: 46px (welcome), 30px (masthead), 34px (pass). Clear space at least 1/9 of the logo height; minimum height 19px.
- PWA icons are the same white logo on a ZIM Blue square.
- Never recolour, stretch or redraw the logo. The design system holds no logo files yet; take any new version (for example a ZIM Blue logo for white grounds) from the ZIM Logo Library only.

## Behaviour and motion
- Transitions 150–200ms ease-out. Screens slide slightly in the reading direction (RTL: from the left). On first view the values strip draws in segment by segment.
- `prefers-reduced-motion` turns off every animation and transition.
- Toasts: ZIM Blue, bottom, about 2.6s, `role="status"`.
- Chevrons point **left** for "forward" (RTL); the back button points right.

## Voice
Hebrew, warm and plain, addressing the participant directly in gender-inclusive forms ("המנהל/ת", "בוחר/ת"). Short, confident sentences. No exclamation marks in body copy.

## Team map (session 2)
- No rings or dashes around the names: a white circle is still open, a ZIM Blue one is mapped.
- Idea cards use the deck's six colours as a top rule and icon disc only; text stays ZIM Blue. They are for reading, so they have no button styling.
- Profile marks use the session deck's colours (ZIM Blue, cyan, orange, grey), always with an icon and a label. This mix is not one of the brand book's approved combinations. To stay inside Blue + Cyan + White, set every profile's `tone` to `"soft"` in `program.json`.
