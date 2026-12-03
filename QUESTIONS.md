# Open questions and working assumptions

Each item lists the question, and the choice made so work can continue. Please confirm or correct.

## Deployment
1. **Deploys run only from `main`.** `deploy.yml` triggers on pushes to `main`. Development happens on the branch `claude/new-session-je9ksn`, so nothing deploys until that branch is merged into `main` (via a pull request) or the workflow is run manually from the Actions tab with `workflow_dispatch` on `main`.
   *Assumption:* the trigger stays as delivered. The repo owner merges to `main` after review.
2a. **CI Node version changed from 20 to 22.** Node 20 reached end of life in April 2026. The build tools (Vite 8) need Node 20.19+ or 22.12+, so 20 would still work today, but 22 LTS is the supported line and is what the app was built and tested with.

## Content and config
2. **Field names in `program.json` differ slightly from SPEC §6.** The spec says `subtitle`; the JSON uses `subtitleHe`, `titleHe`, `descHe`, etc.
   *Assumption:* the JSON is the source of truth; the build-time schema follows it.
3. **Sessions 2–5 have English text in `subtitleHe`** (e.g. "Leading and Engaging People"), while session 1 has Hebrew.
   *Assumption:* rendered as-is with `dir="auto"`. Hebrew subtitles to be supplied with the session content.
4. **Hebrew session names are drafts** pending approval from the program lead (noted in the kit). Rendered as-is.
5. **"4 משימות אישיות" in the hub header is a fixed number in the mockup.**
   *Assumption:* the count is taken from the number of tasks in config, so sessions with a different task count read correctly.
6. **Heat map URL is a placeholder** (`https://example.com/REPLACE-WITH-HEATMAP-URL`).
   *Assumption:* while the URL contains `REPLACE-WITH`, the row is shown but not clickable, with a short "coming soon" note, so participants are never sent to example.com. Replacing the URL makes it live with no code change.
7. **The photo task's `caption` field in the data model holds the participant's reason** ("למה דווקא התמונה הזאת?"), not the English caption from config. The pass shows this reason under the photo, as in `08-summary.png`.
8. **"יעד" on the Journey pass** shows the fixed line "המנהל/ת שאני בוחר/ת להיות" (as in the mockup), not user input.

## Behaviour
9. **Required focus fields** ("focus" and "first step" in full mode). The spec defines them as required for completion but does not say whether the participant may move to the next tab with them empty.
   *Assumption:* moving between tabs is always allowed; the tab just shows no check until it is complete. No blocking validation.
10. **Deep link to a locked session** (e.g. `#/session/3`).
    *Assumption:* redirects to My journey.
11. **Journey pass before any data exists.**
    *Assumption:* the pass renders with empty-state lines ("עוד לא נבחרו ערכים") rather than being hidden.
12. **Which session the journey header progress refers to.**
    *Assumption:* the latest open session.

## Storage risk (SPEC §5)
13. The exact Safari eviction rule for script-written storage needs to be checked against current WebKit documentation before launch. My understanding (to be verified, not confirmed) is that Safari may clear script-written storage for sites the user has not interacted with for a period of days, and that Home Screen web apps are treated differently. The mitigations in SPEC §5 (install tip, save-as-image nudges, storage-loss notice) are implemented regardless of the exact rule.

## Visual
14. The reference screenshots were rendered with a fallback font, not Rubik. Text widths and line breaks in the app will differ slightly from the screenshots because the app uses Rubik.
