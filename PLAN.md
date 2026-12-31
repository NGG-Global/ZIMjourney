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

## ZIM Design System restyle (8 Dec 2026)

Request: restyle the interface to the "ZIM Design System" artifact. Source files read: its README, `tokens.json`, the Button, Input, Card, Tag and ValuesStrip components, and the icon library. Decisions that need confirmation are in QUESTIONS.md §F.

- [x] Tokens rebuilt from `tokens.json` (`src/styles/tokens.css`), with a negative theme switched by `data-theme`
- [x] Font changed from Rubik to Assistant (the system's web font); licensed Magistral and FB RoniBe named first in the stacks, not bundled
- [x] Buttons, fields, cards, tags and chips restyled to the system's components; error messages in ink with an icon
- [x] Values strip component; closes the welcome banner, every ZIM Blue header and the Journey pass (replaces the wavy header edge)
- [x] Welcome, My journey, session hub, the four task screens, the Journey pass, install tip, settings sheet and dialogs restyled
- [x] Ship scene, compass and container ribs recoloured to ZIM colours; `box` values in `program.json` renamed
- [x] Three ZIM library icons in `src/art/zim/` (privacy, heat map, all tasks done); UI glyphs set to 1.5px strokes
- [x] Theme colour, manifest colours and PWA icons moved to ZIM Blue
- [x] `docs/DESIGN.md`, `CLAUDE.md`, `README.md` and the font line in `docs/ACCEPTANCE.md` updated

**Verification:**
- `npm run build` passes.
- Playwright: 19 of 19 tests pass.
- axe (WCAG 2.2 AA and best practice): no violations on any screen or on the settings sheet.
- Lighthouse (mobile, local build): Performance 99, Accessibility 100, Best Practices 100, SEO 92. SEO stays at 92 until the robots.txt decision in QUESTIONS A5.
- Offline reload and PWA installability: pass.
- The exported pass PNG renders in Assistant with the values strip, and the app made no external requests.
- New colour pairs checked for contrast:
  - cyan 60% on biscay: 5.3:1
  - pigeon post on biscay: 7.0:1
  - ink-muted on soft blue: 6.6:1
  - ZIM Blue on cyan 40%: 8.3:1
  - chip border: 4.0:1
- Before/after screenshots were compared at 390×844 for all eight screens and for these states: name error, install tip, all tasks done, full pass, settings and delete confirmation.

## Wording aligned to the session 1 deck (10 Dec 2026)

Source: the session 1 deck, v18. Only participant-facing terms were taken from it; decisions are in QUESTIONS.md §G.

- [x] "מיקודים" replaces "פוקוסים" and "תחומי מיקוד"; "תמונת הניצחון" replaces "תמונת ההצלחה"
- [x] Focus task renamed "התכנית המנהיגותית שלי", with field labels and hints taken from the plan worksheet
- [x] "ממונה" for the participant's own boss; "תכנית" spelling; checklist titled "משימת יישום עד המפגש הבא"
- [x] Session subtitles in Hebrew for all five sessions
- [x] Values: the deck's 30 Hebrew value cards, in card order
- [x] Tests updated for the new labels and Hebrew values: 19 of 19 pass

## Camera option on the photo task (10 Dec 2026)

- [x] The photo task now has two buttons: "צילום" opens the phone camera directly (`capture="environment"`); "בחירה מהגלריה" opens the gallery or files
- [x] The camera button shows only on touch devices; on a desktop with a mouse, `capture` would only open a file dialog, so the button is hidden there
- [x] The component is generic, so any future photo task in program.json gets both buttons
- [x] Tests: desktop (gallery only) and touch-phone emulation (camera visible, correct `capture` attribute, photo saved): 20 of 20 pass; axe shows no issues in the empty or filled state
- [ ] Check on a real iPhone and a real Android phone during the pilot

## Masthead with the ship and program name (10 Dec 2026)

- [x] `Masthead` component: logo, program name, the ship in a new `banner` crop of `ShipScene` (sea drawn past both edges), values strip
- [x] Rendered once in `App` outside the per-screen wrapper; its view transition is switched off, so it holds still while screens slide
- [x] My journey and session headers moved onto white below it; the gear joined the title row; the journey logo moved to the masthead
- [x] Screens fill the height left under the masthead (no extra scroll)
- [x] Checked at 360px, 390px and desktop; axe clean on journey, session, task and pass; new test for the masthead (21 of 21 pass)

## Program renamed to ZIM Lead Beyond (10 Dec 2026)

- [x] `program.json` name, page title and description, PWA name and description, README, CLAUDE.md, SPEC, DESIGN
- [x] Masthead sea: wave copies now overlap by a period, which removes a hairline seam left of the ship
- [x] Checked on Welcome, the masthead and the journey pass; 21 of 21 tests pass

## Session 2: team map
- [x] `team` task type: schema, storage, completion rules
- [x] Map, person and work plan views with their own addresses
- [x] Journey pass: chosen people and actions, profiles off by default
- [x] Session 2 content in `program.json`, kept locked
- [x] Tests on a build with session 2 opened (320–480px)
- [ ] Content approval, then open the session
- [ ] Check on a physical iPhone and Android phone
