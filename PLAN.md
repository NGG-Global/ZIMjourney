# Implementation plan

Mapped to `docs/SPEC.md §8`. Each chunk ends with `npm run build`, Playwright screenshots at 390×844 compared against `reference/screens/`, a commit, and a push to `main` (GitHub Pages redeploys on every push).

## Audit (step 0): gap list

Audit date: 3 Dec 2026. Sources: `CLAUDE.md`, `docs/SPEC.md`, `docs/DESIGN.md`, `docs/ACCEPTANCE.md`, `content/program.json`, `reference/README.md`, `reference/prototype.dc.html`, `reference/screens/01–08`.

**State of the code at audit time:** milestone 1 only. Vite/React/TS scaffold, Rubik fonts, design tokens, hash router, build-time validation of `program.json`, deploy workflow, and a placeholder shell screen. Everything below was missing.

### Content
- [x] Copy that appears in the mockup but not in `program.json` added to `program.json` (screen titles that differ from hub titles, the focus "for my manager" eyebrow, the values input placeholder, the pass destination line). Generic UI copy goes in `src/strings.he.ts`.
- [x] Schema extended for the new fields

### Screens (SPEC §2)
- [x] Welcome: hero (logo, eyebrow, title, intro), ship illustration, privacy line, name field, "עולים לסיפון", language footnote
- [x] My journey: greeting, title, logo, settings gear, current-session progress, route of 5 ports, open-session card with start/continue/done CTA, locked rows, journey-pass card
- [x] Session hub: back, eyebrow, title, task-count line, progress bar, task rows (number/check, title, description, container rib, manager tag), group activity rows (external links), "before we meet again" checklist
- [x] Photo task: navy frame, drop zone, picked photo with `object-fit: contain`, "החלפת תמונה" chip, English caption, reason textarea, save
- [x] Values task: compass, 3 numbered inputs, 20-value chip grid, fill/clear logic, toast on a 4th pick
- [x] Text task: navy prompt card with textarea
- [x] Focus task: reminder strip (photo + value tags), segmented tabs with done checks, full/short fields, value toggle chips, next/finish CTA
- [x] Journey pass: boarding-pass layout, נמל/יעד grid, photo, reason, value tags, tear line with notches, insight, focuses with first steps, save-as-image button and note
- [x] Not-found and locked-session handling

### Motifs (DESIGN.md, exact SVGs from the prototype into `src/art/`)
- [x] Container ship + sun + horizon + 3 wave layers
- [x] Wave edge under navy headers
- [x] Compass
- [x] Ship glyph (current port), heat map glyph
- [x] Line icons: chevrons, camera, external link, download, phone-check, ticket, image, check, gear, close, share/plus for the install tip
- [x] Container ribs (`repeating-linear-gradient`, colour from the task's `box`)
- [x] Boarding-pass tear line with notches

### Behaviour
- [x] Storage (SPEC §3): `journal:v1` in IndexedDB via `idb-keyval`, schema version + migration hook, ~400ms debounced autosave, flush on `pagehide` / hidden
- [x] Photo Blob stored separately (`photo:<session>-<task>`), EXIF-correct, ≤1600px JPEG 0.85
- [x] Completion rules (photo, values, text, focus full/short) shared by hub, journey and pass
- [x] Checklist persistence
- [x] Session unlock: `status: "open"` or `opensAt` in the past
- [x] `navigator.storage.persist()` on first load; visited flag in `localStorage`
- [x] Save as image (SPEC §4): fonts ready + photo decoded → `html-to-image` 2× → Web Share with file → download fallback; `AbortError` silent; result toast
- [x] Toasts (`role="status"`, ~2.6s)

### Motion (step 2 of the brief)
- [x] Welcome: ship bob, wave parallax (18/24/32s), sun fade-in, ship sails out on "עולים לסיפון"
- [x] Header wave-edge drift (40s)
- [x] Screen transitions: View Transitions API with direction, CSS fallback
- [x] Journey route: line draws down, ports pop in with stagger, ship marker bob, open card rises last
- [x] Progress bars animate from 0 and on change
- [x] Task completion: badge fill bounce + check draw; focus tab check pop
- [x] Value chips: slot badge pulse + value fade-in; chip colour transition
- [x] Compass needle damped swing on enter
- [x] Photo fade/scale-in
- [x] Pass print reveal, tear line draws from both edges, export progress state, success toast
- [x] Toast enter/leave
- [x] Button press scale; focus ring kept
- [x] All of the above off under `prefers-reduced-motion: reduce`

### Finish (SPEC §5, §7, milestones 7–8)
- [ ] PWA: manifest, icons 192/512 + maskable from the navy logo tile, offline precache, `autoUpdate`, `scope`/`start_url` `./`
- [ ] One-time dismissible add-to-Home-Screen tip (iOS steps; Android install prompt)
- [ ] Settings sheet: rename, delete all data behind an in-page confirm
- [ ] Storage-loss notice
- [ ] Nudge to save as image once all tasks in a session are done
- [ ] Playwright smoke test + per-screen screenshots in `test-results/screens/`
- [ ] Lighthouse mobile pass
- [ ] Acceptance walkthrough (below)

## Milestones
- [x] 1. Scaffold + empty deploy
- [x] 2. Welcome + Journey route + Session hub
- [x] 3. Storage + autosave + values and text tasks
- [x] 4. Photo task
- [x] 5. Focus task
- [x] 6. Journey pass + save as image
- [ ] 7. PWA, install tip, settings/reset, storage-loss notice
- [ ] 8. Playwright, Lighthouse, polish

## Acceptance walkthrough (`docs/ACCEPTANCE.md`)
_Filled in at the end of milestone 8._
