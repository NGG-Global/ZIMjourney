# Design: ZIM Leading Forward journal

**Direction: "a container ship's voyage".** ZIM is a shipping company, and the program is framed as a sea voyage. The UI should feel maritime and corporate: flat navy fields, the sea, a route of ports, shipping containers, a compass, a boarding pass. Calm and precise; never cartoonish. Match `reference/screens/`.

## Tokens
```css
:root {
  --zim-navy: #1D2B62;      /* sampled from the official logo: headers, primary buttons, selected states */
  --navy-deep: #121B42;     /* body text, dark cards */
  --hull: #0E1638;          /* ship hull, darkest */
  --sea-1: #2A3D84;         /* wave layers */
  --sea-2: #22336F;
  --sea-mist: #F4F7FC;      /* app background */
  --mist-2: #E6ECF7;        /* subtle fills, segmented control track */
  --line: #D5DDEC;          /* card borders */
  --field-line: #C3CDE2;    /* input borders */
  --muted: #46506E;         /* secondary text (AA on mist and white) */
  --muted-2: #2C3656;       /* intro paragraphs */
  --on-navy-muted: #D6DDEE; /* secondary text on navy */
  --signal: #E8632A;        /* accent: progress fill, live markers, export CTA background */
  --signal-text: #B8460F;   /* accent as text on light backgrounds (AA) */
  --signal-soft: #F2A27A;   /* accent as text on navy (AA) */
  --tag-bg: #FDE8DD; --tag-text: #8F360B;
  /* container palette, decorative only */
  --box-orange: #E8632A; --box-teal: #2E8A8A; --box-sand: #E9B949; --box-steel: #8C9BBF;
  --radius-s: 4px; --radius-m: 8px; --radius-l: 10px; --radius-xl: 12px;
  --shadow-card: 0 6px 18px rgba(18,27,66,.10);
  --shadow-pass: 0 16px 40px rgba(6,10,30,.35);
}
```
Only the navy is official brand colour (from the logo). The signal orange and the container colours are NGG's design choice. Keep the navy dominant and use the orange sparingly.

## Type
- Rubik, from `@fontsource/rubik` with Hebrew + Latin subsets. Weights: 800 for titles and big numbers, 700 for buttons and card titles, 600 for labels, 400–500 for body.
- Sizes: screen titles 30–40px (line-height 1.05–1.1); card titles 17–20px; body 15–16px (line-height 1.5–1.55); labels 13–15px; nothing below 12px.
- No letter-spaced uppercase eyebrows. English eyebrows use sentence case, e.g. "Session 1 · Setting the Course".

## Layout
- Phone column 390px wide (fluid 360–480). Inner padding 20–24px.
- Navy screen headers end in a **wave edge**: an SVG path filled with `--sea-mist`, overlapping the header's bottom by 1px.
- Cards: white, 1px `--line` border, 10–12px radius. An elevated card adds `--shadow-card`.
- Primary button: navy fill, white text, 52–54px tall, 10px radius, full width. On navy screens the main CTA is the signal orange with navy text (the export button).

## Motifs (inline SVG, drawn in code; no stock images)
- **Container ship** (welcome hero): a navy-black hull, a burnt-orange waterline band, a white bridge with a dark funnel, three stepped rows of small rectangular containers in the container palette, a soft orange sun, three wave layers. See `reference/screens/01-welcome.png` and the SVG in `prototype.dc.html`.
- **Route of ports** (journey): a vertical dashed line. Each port is a circle: navy with a ship glyph for the current session, an outlined circle with the session number for locked ones.
- **Container ribs** (task cards): a 14px strip at the inline-end edge, `repeating-linear-gradient(180deg, color 0 5px, darker 5px 7px)`. Each task gets its own container colour.
- **Compass** (values): a navy disc with a white needle and an orange north half.
- **Boarding pass** (summary): a dark header strip, a two-field grid (נמל / יעד), a dashed tear line with half-circle notches cut in the navy background colour at both edges.
- **Heat map glyph** (group activity row): a 3×3 grid of orange tints.
- Icons: 1.8–2.2px stroke line icons (camera, chevrons, external link, download, phone-check, lock). Lucide is a fine source. No emoji.

## Logo
- `assets/zim-logo-white.png`: white stars + wordmark on transparent, for navy backgrounds. Heights: 46px (welcome), 34px (headers and pass).
- `assets/zim-logo-navy-square.png`: the original square tile. Use it for PWA icons: generate 192/512 maskable from it.
- Never recolour, stretch or redraw the logo.

## Behaviour and motion
- Transitions 150–200ms ease-out. Fade/slide screens slightly in the reading direction (RTL: from the left). Respect `prefers-reduced-motion`.
- Toasts: dark navy, bottom, about 2.6s, `role="status"`.
- Chevrons point **left** for "forward" (RTL); the back button points right.

## Voice
Hebrew, warm and plain, addressing the participant directly in plural or gender-inclusive forms ("המנהל/ת", "בוחר/ת"). Short sentences. No hype.
