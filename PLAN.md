# Implementation plan

Mapped to the milestones in `docs/SPEC.md §8`. Each milestone ends with `npm run build`, Playwright screenshots at 390×844 compared against `reference/screens/`, and a commit.

## Milestone 1: Scaffold and empty deploy
- [x] Vite + React 18 + TypeScript project, `base: './'`, `tsc -b && vite build`
- [x] `<html lang="he" dir="rtl">`, viewport meta, theme colour
- [x] Rubik from `@fontsource/rubik`, Hebrew + Latin subsets only, weights 400/500/600/700/800
- [x] Design tokens from `docs/DESIGN.md` as CSS variables; base stylesheet (focus ring, reduced motion, phone column centred on desktop)
- [x] Hash router (`#/welcome`, `#/journey`, `#/session/:n`, `#/session/:n/:taskId`, `#/pass`, `#/pass/:n`) with no dependency
- [x] `content/program.json` typed and validated at build time (zod schema used only by a Vite plugin, so zod is not shipped in the bundle)
- [x] Generic UI strings in `src/strings.he.ts`
- [x] `.github/workflows/deploy.yml` in place (from the kit; CI Node bumped 20 → 22 LTS), `package-lock.json` committed
- [x] Empty shell screen that proves fonts, tokens, logo and routing work

## Milestone 2: Welcome, Journey route, Session hub (static, from config)
- [ ] Shared pieces: `NavyHeader` with wave edge, `BackButton`, `Chevron`, icons (inline SVG, Lucide-style strokes)
- [ ] Welcome: hero with logo, ship SVG, privacy line, name field, "עולים לסיפון"
- [ ] Journey: greeting, progress bar, route of 5 ports (open card / locked row), journey pass card, settings gear placeholder
- [ ] Session unlock rule: `status: "open"` or `opensAt` in the past
- [ ] Session hub: header, progress, task rows with container ribs, "למנהל/ת" tag, group activity rows, checklist
- [ ] Screenshots vs 01, 02, 03

## Milestone 3: Storage, autosave, values and text tasks
- [ ] `Journal` type + IndexedDB via `idb-keyval` (`journal:v1`), schema version + migration hook
- [ ] Journal context/provider with ~400ms debounced writes, flush on `visibilitychange`/`pagehide`
- [ ] `navigator.storage.persist()` on first load; `localStorage` visited flag
- [ ] Completion rules per task type (shared helper used by hub, journey and pass)
- [ ] Values task: compass, 3 numbered inputs (`dir="auto"`), chip grid, toast on 4th chip
- [ ] Text task: navy prompt card + textarea
- [ ] Toast component (`role="status"`, ~2.6s)
- [ ] Checklist persistence
- [ ] Screenshots vs 05, 06

## Milestone 4: Photo task
- [ ] File input (`accept="image/*"`, no `capture`), drop zone in navy frame
- [ ] `createImageBitmap(file, { imageOrientation: 'from-image' })`, fallback via `<img>` decode
- [ ] Downscale to ≤1600px long edge, JPEG 0.85, store Blob under `photo:<id>`
- [ ] Display with `object-fit: contain`, "החלפת תמונה" chip, object URL lifecycle
- [ ] Reason textarea, English caption from config
- [ ] Screenshot vs 04

## Milestone 5: Focus task
- [ ] Reminder strip (photo thumbnail + value tags)
- [ ] Segmented tabs 1..count with done checks
- [ ] Full mode fields (focus, success, value toggle chips, step, stop) and short mode (focus line only)
- [ ] "לתחום הבא" / "סיום וצפייה בכרטיס המסע"
- [ ] Screenshot vs 07

## Milestone 6: Journey pass and save as image
- [ ] Boarding-pass layout: header strip, נמל/יעד grid, photo, reason, value tags, perforation with notches, insight, focuses + first steps
- [ ] `html-to-image` `toBlob` at 2×, after `document.fonts.ready` and photo decode
- [ ] Web Share API with file → fallback `<a download>` `ZIM-Journey-Session1.png`; silent on `AbortError`; result toast
- [ ] Screenshot vs 08

## Milestone 7: PWA, install tip, settings, storage-loss notice
- [ ] `vite-plugin-pwa` (`registerType: 'autoUpdate'`, `scope`/`start_url` `./`, precache), icons 192/512 + maskable from `zim-logo-navy-square.png`
- [ ] One-time dismissible Add-to-Home-Screen tip (iOS instructions; Android `beforeinstallprompt`)
- [ ] Settings sheet: rename, delete all data behind an in-page confirm dialog
- [ ] Storage-loss notice when the visited flag exists but the journal is empty
- [ ] Nudge to save as image once all session tasks are done

## Milestone 8: Tests, Lighthouse, polish
- [ ] Playwright smoke test: onboard → values + insight + focus (short and full) → reload → persists → pass
- [ ] Lighthouse mobile ≥ 90 / 95 / 95, installable, offline
- [ ] Network check: no requests beyond same-origin static files
- [ ] Final screenshot comparison 01–08, RTL and 360–480px checks
- [ ] Walk through every item in `docs/ACCEPTANCE.md`
