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
- [x] PWA: manifest, icons 192/512 + maskable from the navy logo tile, offline precache, `autoUpdate`, `scope`/`start_url` `./`
- [x] One-time dismissible add-to-Home-Screen tip (iOS steps; Android install prompt)
- [x] Settings sheet: rename, delete all data behind an in-page confirm
- [x] Storage-loss notice
- [x] Nudge to save as image once all tasks in a session are done
- [x] Playwright smoke test + per-screen screenshots in `test-results/screens/`
- [x] Lighthouse mobile pass
- [x] Acceptance walkthrough (below)

## Milestones
- [x] 1. Scaffold + empty deploy
- [x] 2. Welcome + Journey route + Session hub
- [x] 3. Storage + autosave + values and text tasks
- [x] 4. Photo task
- [x] 5. Focus task
- [x] 6. Journey pass + save as image
- [x] 7. PWA, install tip, settings/reset, storage-loss notice
- [x] 8. Playwright, Lighthouse, polish

## Acceptance walkthrough (`docs/ACCEPTANCE.md`)
Checked on 3 Dec 2026 against the production build, locally (`vite preview`) and on the live site. "Playwright" means the suite in `e2e/` (19 tests, all passing).

### Functional
- [x] **Welcome on first visit, My journey afterwards.** Playwright `smoke.spec.ts`: a fresh context lands on Welcome; after onboarding, a reload opens `#/journey`.
- [x] **5 ports from config; only session 1 opens; unlock by config.** Playwright checks one port per configured session (5), exactly one open card, and that a deep link to a locked session redirects with a toast. A temporary build with session 2 `opensAt` in the past and session 3 `status: "open"` opened both with no code change; session 4 with a future `opensAt` stayed locked and its deep link redirected. `program.json` was restored afterwards.
- [x] **Hub progress and checkmarks follow SPEC §2.** Playwright fills values, insight and focus, then checks three row checks and the hub progress bar at 3 of 4 (the photo test covers the fourth task). The rules live in one module (`src/storage/completion.ts`) shared by hub, journey and pass.
- [x] **Photo: upright, ≤ 1600px, never cropped** (Chromium). Playwright uploads a 2400×1800 JPEG with EXIF orientation 6 and reads back from IndexedDB a portrait JPEG, upright (checked by pixel colour) and no larger than 1600px (1200×1600 when measured); every photo view uses `object-fit: contain`. *Camera and gallery on a physical iPhone and Android phone still need a device check (QUESTIONS A3).*
- [x] **Values.** Playwright: a chip fills the next empty slot, tapping it again clears it, a 4th pick shows the toast, typed values save, fields carry `dir="auto"` once they hold text, and Hebrew input computes to `direction: rtl`.
- [x] **Focus.** Playwright: 3 tabs, a check per completed tab, and the connected-value chips are exactly the 3 values chosen in the values task. The `short` project runs the same flow on a build with `focusMode: "short"` (2 fields instead of 5).
- [x] **Autosave.** Playwright types without leaving the field, waits 550ms and reads the text straight from IndexedDB, which is what a killed browser reopens with. The smoke test also reloads and finds every field.
- [x] **Checklist persists.** Playwright ticks an item, reloads, and finds it ticked.
- [x] **Heat map link.** Playwright: the row is an `<a>` to `https://pulse-map-workshop.lovable.app` with `target="_blank"` and `rel="noopener noreferrer"`.
- [x] **Journey pass and save as image** (desktop). Visual match with `08-summary.png` (side-by-side check). Playwright downloads `ZIM-Journey-Session1.png` and checks the result toast. The exported file was opened and checked by hand: 780×1298 px (2× the 390px pass), with the photo and Rubik text. *The iOS/Android share sheet still needs a device check (QUESTIONS A3).*
- [x] **Settings.** Playwright renames, then deletes all data behind the in-page dialog and confirms that IndexedDB and the `zim:` localStorage keys are empty and the app is back on Welcome.
- [x] **No network requests after load.** Playwright records every request across all screens and a pass export: all are same-origin.

### Visual
- [x] **Screens match `reference/screens/01–08`.** Screenshots in `test-results/screens/` compared side by side at 390×844. Deliberate differences are listed in QUESTIONS section E.
- [x] **RTL.** Chevrons point the right way, the container rib is on the inline-end edge, tab arrow keys follow RTL order, and user text uses `dir="auto"`. Checked in screenshots. Playwright confirms that focus tab 1 sits on the right and that ArrowLeft moves to the next tab.
- [x] **360–480px and desktop.** Playwright: no horizontal overflow at 360 and 480; at 1280 the column is at most 480px wide and centred.

### Quality
- [x] **Build and console.** `npm run build` (with `tsc -b`) passes with no errors. Playwright visits every screen and fails on any console error or warning.
- [x] **Lighthouse, PWA, offline.** Lighthouse 12.8 mobile on the live site: Performance 100, Accessibility 100, Best Practices 100 (FCP 1.2s, LCP 1.4s, TBT 0ms, CLS 0.001). axe-core: 0 violations on every screen and on the settings sheet. The manifest and service worker pass the installability checks. After one visit, an offline reload of My journey and the pass works.
- [x] **Playwright smoke.** `npm run test:e2e`: onboard → values + insight + focus (full and short) → reload → data persists → open pass. 19/19 pass.
- [x] **Deployed.** GitHub Actions deploys every push to `main`. Live at https://ngg-global.github.io/ZIMjourney/ and serving the same build hash as the local build.
