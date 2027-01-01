# Product spec: Digital Journey Journal (ZIM Lead Beyond)

## 1. Context
- **Client:** ZIM (shipping). **Program:** "ZIM Lead Beyond": 5 sessions, about 25 department managers, one session every two weeks. Delivered by NGG.
- **The program metaphor is a sea voyage.** Sessions: Setting the Course → Rallying the Crew → Weathering the Storm → Changing Tack → Widening the Horizon.
- **What the journal is for:** each participant keeps their personal outputs (a photo, their values, insights, focus areas, practice assignments) on their own phone across the whole program. They show their focus areas to their own manager as homework.
- **Decisions already made with the program lead:**
  - Personal, never shared. No user accounts and no passwords. **Data is stored only on the device.** The facilitator does not need to see it.
  - At the end of each session the participant can **save their outputs as an image** to their phone gallery, so nothing is lost.
  - Participants may write in Hebrew or English.
  - Group activities, such as the live heat map, happen on separate platforms. The journal only links to them.

## 2. Screens and flow (session 1 is fully specified; sessions 2–5 come later via config)

**Masthead (every screen after Welcome):** a ZIM Blue band at the top with the white ZIM logo, the program name ("ZIM Lead Beyond") and a smaller version of the Welcome ship on the sea, closed by the values strip. It is rendered once by the app shell and stays in place while screens change below it; it scrolls with the page (it is not pinned, so it never covers fields while the keyboard is open). Screen headers sit below it on white.
Match `reference/screens/` for layout and visuals.

1. **Welcome / onboarding** (`#/welcome`, shown until a name is saved)
   - Navy hero: ZIM logo, "ZIM Lead Beyond", title "יומן המסע שלי", one line of intro, an illustrated container ship on waves.
   - A privacy line: "נשמר רק בטלפון שלך…"
   - A name field (first name) and the primary button "עולים לסיפון".
   - A footnote: you can write in Hebrew or English.
2. **My journey** (`#/journey`, home)
   - Under the masthead (see below): greeting, title, the settings gear, and progress for the current session (done tasks / total).
   - **The route:** a vertical dashed line with 5 "ports", one per session. An open session is a white card with English name, Hebrew name, subtitle and a CTA (start / continue / done · view). A locked session shows its names and number only.
   - A dark card at the bottom: "כרטיס המסע שלי" → summary.
3. **Session hub** (`#/session/:n`)
   - Under the masthead: session names, the line "4 משימות אישיות. אפשר לחזור ולערוך בכל שלב." and a progress bar.
   - **Task rows**, one per task in config. Each shows a number or a done check, title, one-line description, and a coloured "container-rib" strip at the inline-end edge. The focus task carries a small tag "למנהל/ת".
   - **Group activity rows** from config, e.g. the heat map, as external links (open in a new tab).
   - **"Before we meet again" checklist** (config). Checkboxes persist.
4. **Task: photo** (`type: "photo"`)
   - A navy frame holding the photo area and two buttons: "צילום" (a file input with `capture="environment"`, which opens the camera directly on phones; hidden on devices without a touch screen, where it would only open a file dialog) and "בחירה מהגלריה" (`accept="image/*"`, no `capture`). After a pick, show the image with `object-fit: contain` (never crop); the same two buttons replace it.
   - An English caption under the frame (from config).
   - A textarea for the reason ("למה דווקא התמונה הזאת?"). Save → back to the hub.
   - **Image handling:** downscale on the device to a max of 1600px on the long edge, as JPEG with quality 0.85, before storing. Fix EXIF orientation (`createImageBitmap(file, { imageOrientation: 'from-image' })`).
5. **Task: values** (`type: "values"`)
   - A compass illustration, title "המצפן שלי", intro.
   - 3 numbered text inputs (free text, `dir="auto"`).
   - A chip grid of the values from config (the 30 Hebrew value cards from the session 1 deck; originally 20 English values). Tapping a chip fills the next empty slot. Tapping a selected chip clears it. When all 3 slots are full, show a toast: "כבר נבחרו 3 ערכים. מחקו אחד כדי להחליף."
6. **Task: text** (`type: "text"`, used for the insight)
   - A navy card with a large prompt label ("היום הבנתי ש...") and a textarea.
7. **Task: focus** (`type: "focus"`)
   - At the top, a reminder strip: a photo thumbnail and value tags ("המצפן שלי").
   - A segmented tab control for focus 1/2/3, with a check on each completed tab.
   - Fields per focus. `focusMode: "full"`: focus (required), what success looks like, connected values (toggle chips built from the 3 chosen values), first step (required), what I stop doing. `focusMode: "short"`: the focus line only.
   - CTA: "למיקוד הבא", then on the last tab "סיום וצפייה בכרטיס המסע" → summary.
8. **Summary: "Journey pass"** (`#/pass` or `#/pass/:n`)
   - Styled like a boarding pass on a navy background. Header with "ZIM Lead Beyond · Journey pass", the name and the logo. Two fields: "נמל" (session) and "יעד" (the manager I choose to be). Then the photo (contain), the caption, value tags, a perforated tear line with notches, the insight, and the 3 focuses with first steps.
   - Button: "שמירה כתמונה בגלריה" (see §4).
   - In a later iteration the pass can stack all sessions completed so far. For now, render session 1.

**Completion rules (session 1):** photo done = a photo is stored. Values done = 3 non-empty values. Text done = non-empty. Focus done = every focus has a focus line, plus a first step when `full`.

## 3. Data model (IndexedDB, one store, key `journal:v1`)
```ts
type Journal = {
  version: 1;
  name: string;
  createdAt: string; updatedAt: string;
  sessions: Record<number, {
    tasks: Record<string, TaskData>;   // keyed by task id from program.json
    checklist: boolean[];
  }>;
};
type TaskData =
  | { type: 'photo'; photoKey?: string; caption: string }      // photo Blob stored separately under `photo:<id>`
  | { type: 'values'; values: [string, string, string] }
  | { type: 'text'; text: string }
  | { type: 'focus'; items: { focus: string; success: string; values: string[]; step: string; stop: string }[] };
```
- Autosave: debounce writes (about 400ms) on every change. No "save" is ever required. The "שמירה" buttons just navigate back.
- On first load call `navigator.storage.persist()`, and ignore the result.
- Include a schema `version` and a migration hook.
- **Settings sheet** (small gear in the journey header): edit name; "מחיקת כל הנתונים" behind a confirm dialog built into the page (no `confirm()`).

## 4. Save as image
- Render the Journey pass node to PNG at 2× (`html-to-image` `toBlob`). Wait for fonts (`document.fonts.ready`) and the photo to decode first.
- If `navigator.canShare?.({ files: [file] })` is true, call `navigator.share({ files: [file], title: 'כרטיס המסע שלי' })`. On iOS the share sheet offers "Save Image", which saves to Photos. Otherwise trigger a download (`<a download>`) named `ZIM-Journey-Session1.png`.
- Show a toast with the result. Handle `AbortError` (the user cancelled) silently.

## 5. Storage risk (important)
Safari can evict script-written storage for sites that aren't used for a while unless they're added to the Home Screen. I'm not certain of the exact rule, so check current WebKit behaviour. Mitigate:
- Make the app an installable PWA, and show a one-time, dismissible tip on the journey screen: how to add it to the Home Screen (iOS: Share → Add to Home Screen; Android: install prompt).
- Push the "save as image" step at the end of each session (the summary CTA, and a gentle nudge after all tasks are done).
- If the journal is empty but the user has visited before (keep a tiny flag in `localStorage` as well), show a calm notice that data may have been cleared by the browser.

## 6. Config: `content/program.json`
The single source of program content. Validate it at build time (zod or a hand-written type guard). Session fields: `n`, `en`, `he`, `subtitle`, `status` (`"open" | "locked"`), optional `opensAt` (ISO date; the session auto-unlocks once the device date passes it), `tasks[]`, `groupActivities[]`, `checklist[]`. Global: `values[]`, `focusMode`, strings.
Opening session 2 later = editing JSON and pushing. The GitHub Action redeploys.

## 7. Non-functional
- Works on iOS Safari 16+ and Android Chrome. Designed at 390×844, fluid from 360 to 480. On a desktop, centre a phone-width column on the sea-mist background.
- Lighthouse on mobile: performance ≥ 90, accessibility ≥ 95, PWA installable.
- Offline after the first load.
- No console errors.

## 8. Milestones
1. Scaffold (Vite/React/TS, fonts, tokens, routing, `program.json` loading + validation, GitHub Action). Deploy an empty shell to Pages.
2. Welcome + Journey route + Session hub (static, from config).
3. Storage layer + autosave + task types: values, text.
4. Photo task (pick, orient, downscale, store Blob, display).
5. Focus task (tabs, full/short modes, completion).
6. Journey pass + save as image (share/download).
7. PWA, install tip, settings/reset, storage-loss notice.
8. Playwright smoke tests, Lighthouse pass, polish against the reference screenshots.

## 9. Open items (do not block on these; use placeholders)
- The Hebrew session names were drafted by NGG and are pending approval from the program lead.
- Heat map URL: placeholder in config until the heat map app is deployed.
- Content for sessions 2–5: TBD. Keep them locked.
- English UI: not now, but keep all strings in content files.

## Session 2: team map (task type `team`)
- **Views, each with its own address:** the map (`#/session/2/team`), one person (`#/session/2/team/<id>`), the work plan (`#/session/2/team/plan`).
- **Map:** the participant in the centre, up to `maxMembers` people around at an equal distance (position has no meaning), each with a profile icon. A fully mapped person turns ZIM Blue. When everyone is mapped, the intro presents the finished map.
- **Person:** profile (one or several, `multiProfile`); "כפתורי הנעה פוטנציאליים", the motivators of the chosen profiles plus an optional "אחר" with free text, each marked יש / חסר; `actionCount` free-text actions, of which one is enough; and ideas for inspiration, for reading only.
- **Way back to the map:** every person's screen and the work plan have a "להצגת מפת הצוות" button. After the last person it is the main button.
- **Work plan:** a card per person, a choice of `firstPicks` people to start with, and what is missing for most of the team when there is a clear pattern (at most two tied).
- **Done when** everyone on the map has a profile, all its motivators marked and one action, and `firstPicks` people (or everyone, in a smaller team) are chosen.
- **Pass:** the chosen people and their actions. Profiles are left out of the image unless the participant switches them on; the switch is off on every visit.
- **Data:** `{ type: 'team', members: [...] }` under the session's tasks. Maps saved before 1 Jan 2027 had one action, which becomes the first of the actions; their answers about the three earlier levers are no longer shown. Additive, so the journal stays at version 1 and earlier sessions' data is untouched.
- **Release:** session 2 was opened on 31 Dec 2026 (`status: "open"`). To preview a session that is still locked, build with `VITE_OPEN_SESSIONS_OVERRIDE=<n>`.

## Session status on the route
- **Active** ("פעיל"): the latest open session. **Done** ("הושלם"): every open session before it, because the meeting has taken place. This follows `program.json` and does not depend on what the participant filled in.
- A done session stays open for editing. Its link reads "להשלמת המשימות" while tasks are missing, otherwise "לצפייה ועריכה".

## New versions
- Opening the journal always loads the newest version from the network. Offline, or after 3 seconds without an answer, it opens the saved copy.
- A journal that is already open reloads by itself, on My journey only, after about 1.5 quiet seconds and never with a dialog open. It also looks for a new version when it returns to the foreground.
- Versions from before 31 Dec 2026 cannot do this, so the new service worker moves them to the new version as soon as it is installed, a few seconds after they are opened.

## Pass of a past session
- "כרטיס המסע שלי" on My journey opens the current session's pass. The hub of every past session links to its own pass, also when tasks are missing.
