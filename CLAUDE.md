# ZIM Leading Forward: Digital Journey Journal

A mobile-first, Hebrew (RTL) web app that managers in ZIM's "Leading Forward" program use on their own phones during and between the five program sessions. NGG runs the program; this repo is the participant journal. It is deployed as a static site on GitHub Pages.

## Read these before writing code
1. `docs/SPEC.md`: what to build: screens, flows, data, behaviour, edge cases.
2. `docs/DESIGN.md`: visual language, tokens, components, motifs.
3. `content/program.json`: all program content (sessions, tasks, values, copy). The UI renders from it.
4. `reference/screens/*.png` and `reference/prototype.dc.html`: the approved interactive mockup. Match its layout and flow; colour and type now follow the ZIM Design System (see DESIGN.md). `reference/README.md` explains how to read the prototype file.
5. `docs/ACCEPTANCE.md`: the definition of done. `docs/DEPLOY.md` covers GitHub Pages.

## Stack (do not change without asking)
- Vite + React 18 + TypeScript, function components and hooks. Plain CSS (CSS variables plus one stylesheet per component, or CSS modules). No UI framework, no Tailwind.
- Storage: IndexedDB through `idb-keyval`. Nothing ever leaves the device: no backend, no analytics, no external requests at runtime.
- Fonts: `@fontsource/assistant` (Hebrew + Latin subsets), bundled: the ZIM Design System's web font. The licensed brand fonts (Magistral, FB RoniBe) are named first in the stacks but not bundled. No Google Fonts link.
- Export to image: `html-to-image` (or `modern-screenshot`), then the Web Share API with a file, falling back to a download.
- PWA: `vite-plugin-pwa` (manifest + offline precache).
- Routing: hash-based (`#/session/1/values`), so GitHub Pages never 404s and the browser Back button works.
- `vite.config.ts` → `base: './'`.

## Commands
- `npm install`
- `npm run dev`: local dev
- `npm run build`: type-check + production build to `dist/`
- `npm run preview`: serve the build
- `npm run test:e2e`: Playwright smoke tests (add them; see ACCEPTANCE)

## Rules that matter
- **Hebrew RTL first.** `<html lang="he" dir="rtl">`. Use logical CSS properties (`margin-inline-start`, `padding-inline`, `inset-inline-end`). Use `dir="auto"` on every field and on every display of user-written text: participants may write in English. English program and session names get `dir="ltr"`.
- **No hard-coded copy in components.** Every user-facing string lives in `content/program.json` (or `src/strings.he.ts` for generic UI strings), so a later English version is a content change.
- **Config drives the program.** Sessions, their tasks, unlock state and links all come from `program.json`. Build generic task-type components (photo, values, text, focus, checklist), not one-off screens per session.
- **Privacy is a feature.** No login, no tracking, no cookies, no network calls besides loading the app itself. Say so in the UI, as the mockup does.
- **Accessibility:** real `<button>`, `<label>`, `<input>`. 44px minimum touch targets. Visible focus ring. WCAG AA contrast (the tokens in DESIGN.md already pass, so don't lighten text).
- Keep the bundle small. The app must load fast on a phone over hotel Wi-Fi.

## How to work
1. Read the docs and screenshots, then write a short plan as a checklist in `PLAN.md` before coding.
2. Build in the milestones listed in `docs/SPEC.md § Milestones`. Commit after each one with a clear message.
3. After each UI milestone, run the app and take Playwright screenshots at 390×844. Compare them against `reference/screens/` and fix the differences before moving on.
4. If something in the spec is ambiguous or seems wrong, write the question in `QUESTIONS.md` and continue with the most reasonable choice. Do not invent program content: use clearly marked placeholders.
