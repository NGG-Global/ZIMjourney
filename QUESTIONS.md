# Open questions and working assumptions

Each item states the question and the choice made so work could continue. Items in section A need a decision or an action from the program team. Everything else is an assumption already built into the app; please confirm or correct.

## A. Needs a decision or action before launch

1. ~~**Hebrew subtitles for sessions 2–5.**~~ Resolved (10 Dec 2026): taken from the "program structure" slide of the session 1 deck (v18). See G36.
2. **Hebrew session names are drafts.** The kit marks them as pending approval from the program lead. The session 1 deck (v18) uses the same five names, so they are probably final; please confirm.
3. **Real-device checks that cannot be run from a build server.** The following were verified in desktop Chromium with mobile emulation, not on physical phones. Please test on at least one iPhone (Safari and Home Screen app) and one Android phone (Chrome) before session 1:
   - Camera capture and gallery pick on the photo task.
   - A portrait photo straight from the camera displays upright (the app reads EXIF orientation; Chromium was tested with an orientation-6 file).
   - "שמירה כתמונה בגלריה" opens the share sheet and "Save Image" lands the PNG in the photo gallery.
   - The add-to-Home-Screen tip shows once, and the installed app opens on My journey.
4. **Safari storage eviction.** The exact WebKit rule for clearing script-written storage should be checked against current WebKit documentation. My understanding, which I have not verified, is that Safari may clear storage for sites the user has not interacted with for some days, and that Home Screen web apps are treated differently. The mitigations in SPEC §5 are all in place regardless: the install tip, the save-as-image nudge when a session is complete, `navigator.storage.persist()`, and the storage-loss notice on the welcome screen.
5. **Search engine indexing.** The site is public at a GitHub Pages address. It holds no participant data (everything stays on the phone), but it is a closed-program tool and probably should not appear in search results. *Recommendation:* add `<meta name="robots" content="noindex">` and a `robots.txt` that disallows crawling. Not done yet because it is a policy choice. It is a two-line change.
6. **Build-time dependency warnings.** `npm audit` reports 4 moderate issues in `glob` and `minimatch`, pulled in by `workbox-build` through `vite-plugin-pwa`. They run only on the build machine and are not part of what participants download (`npm audit --omit=dev` reports 0). The suggested fix (`npm audit fix --force`) downgrades the PWA plugin to an incompatible major version, so I left it. *Recommendation:* accept for now and update when the plugin ships a fix.

## B. Deployment

7. **Deploys run from `main`.** `deploy.yml` triggers on pushes to `main`. Work is committed on `claude/new-session-je9ksn` and pushed to `main` as instructed, so every push redeploys the live site.
8. **CI Node version changed from 20 to 22.** Node 20 reached end of life in April 2026. Vite 8 needs Node 20.19+ or 22.12+; 22 LTS is what the app was built and tested with.

## C. Content and config

9. **Field names in `program.json` differ slightly from SPEC §6.** The spec says `subtitle`; the JSON uses `subtitleHe`, `titleHe`, `descHe`, etc. *Assumption:* the JSON is the source of truth, and the build-time schema follows it. A typo in a key fails the build with a clear message.
10. **Copy added to `program.json`.** Five strings appear in the mockup but were missing from the JSON, so they were added rather than hard-coded: `program.passDestinationHe`, the photo and focus `screenTitleHe`, the focus `screenNoteHe` ("להצגה למנהל/ת") and the values `inputPlaceholderHe`.
11. **Task count in the hub header.** The mockup shows a fixed "4 משימות אישיות". *Assumption:* the count comes from the number of tasks in config.
12. ~~**Heat map URL is a placeholder.**~~ Resolved: `https://pulse-map-workshop.lovable.app`. The row opens it in a new tab. Any future link that still contains `REPLACE-WITH` shows as "coming soon" instead of linking to the placeholder.
13. **The photo task's `caption` field holds the participant's reason** ("למה דווקא התמונה הזאת?"), not the English caption from config. The pass shows this reason under the photo, as in `08-summary.png`.
14. **"יעד" on the Journey pass** shows the fixed line "המנהל/ת שאני בוחר/ת להיות", as in the mockup. It is not user input.
15. **Opening a session by date.** `opensAt` is compared with the phone's own clock when a screen renders. A session with an `opensAt` but no tasks would open empty, so the build now prints a warning for that case. Verified with a temporary build: `status: "open"` and a past `opensAt` both open a session; a future `opensAt` keeps it locked. No code change needed.

## D. Behaviour

16. **Focus fields are not blocking.** The spec defines "focus" and "first step" (full mode) as required for completion, but does not say whether the participant may move on with them empty. *Assumption:* moving between tabs is always allowed; a tab shows its check only when complete.
17. **Deep link to a locked session** (e.g. `#/session/3`) redirects to My journey with the toast "המפגש הזה עוד לא נפתח."
18. **Journey pass before any data exists** renders with empty-state lines ("עוד לא נבחרו") rather than being hidden.
19. **Journey header progress** refers to the latest open session.
20. **Additions not in the mockup, each from SPEC §5:** the one-time add-to-Home-Screen tip (phones only, above the route on My journey), a "כל המשימות הושלמו" nudge on the session hub once every task is done, the storage-loss notice on the welcome screen, and the settings sheet behind a gear icon in the header.

## E. Intentional visual differences from `reference/screens/`

Side-by-side comparisons at 390×844 were made for all eight screens. Since the ZIM Design System restyle (section F), layout, flow and motifs follow the mockup, while colour, type and component styling follow the design system. The differences below are deliberate:

21. **Font.** The app uses Assistant (see F27), not the mockup's font, so some lines break differently from the reference screenshots.
22. **Value chips are 44px tall** (mockup: about 40px) to meet the 44px touch-target rule in CLAUDE.md. Horizontal padding is 12px (mockup: 14px) so the three focus-value chips still fit on one row.
23. **Focus reminder thumbnail uses `contain`**, not `cover`, because SPEC says the photo is never cropped. A portrait photo shows with ZIM Blue bars at the sides.
24. **Wave paths were made seamless.** The prototype's wave paths were not periodic, so the drift animation would jump at the loop point. The curves were adjusted slightly to repeat cleanly. (The wavy header edge was later replaced by the values strip; see F30.)
25. **Settings gear** sits at the top inline-end corner of the My journey header, as SPEC §5 asks. The mockup does not show it.
26. **Line height** follows the design system's screen scale (body 16/24, small 14/20), so screens run slightly taller than the reference.

## F. ZIM Design System restyle (8 Dec 2026)

The interface was restyled to the "ZIM Design System" artifact. These points need a decision or confirmation from NGG or ZIM marketing; the app works as built in the meantime.

27. **Licensed fonts.** The brand fonts are Magistral (English) and FB RoniBe (Hebrew), both licensed. They are not bundled. The app ships Assistant, the system's named web and fallback font. *Action if NGG holds web licences:* add the font files and they take over automatically, since the font stacks already name them first.
28. **Official logo files.** The design system has no logo files yet. The app still uses the white logo PNG from the original kit, and the PWA icons are that logo on a ZIM Blue square. *Action:* supply the official files from the ZIM Logo Library (white and ZIM Blue versions) so the app and icons can be checked against them.
29. **One palette per piece.** The brand book asks for one approved palette per piece. The interface uses Blue + Cyan + White. ZIM Red appears only in the values strip, in the red containers (ship scene and task-row ribs), and in the "delete everything" confirmation button, which is the system's highlight button on white. *Please confirm with ZIM marketing* that the containers and the delete button are acceptable, or the button can move to ZIM Blue. (Decided 10 Dec 2026: containers are red and white only, never blue, on the ship and in the ribs.)
30. **Values strip in Hebrew.** The strip runs start to end, so on these RTL screens purple sits on the right. The design system says its components mirror automatically, but printed Hebrew ZIM materials may keep purple on the left. *Please confirm the direction.* The on-screen strip is the colour band only; the official version carries ZIM's value words, which need the brand center artwork.
31. **Errors and the delete action.** The brand book defines no error colour, and the system forbids ZIM Red for errors. Validation messages appear in ink with an alert icon. The delete confirmation uses ZIM Red as emphasis, not as an error state.
32. **Derived values.** The brand book does not cover these, so they were chosen for contrast and are documented in `docs/DESIGN.md`:
    - placeholder text in raven (4.7:1)
    - chip borders in blue 60% (4.0:1)
    - soft-blue panels instead of grey, to stay in one palette
    - the pass header band in biscay, so it separates from the ZIM Blue margin
    - a dark navy for the ship hull
33. **Container colour names changed in `program.json`.** The `box` field now takes `red`, `red-light`, `wine` or `white` (first `orange`, `teal`, `sand`, `steel`; then briefly `red`, `cyan`, `blue`, `light-blue`, until the 10 Dec 2026 decision that containers are never blue). Content for sessions 2–5 must use the new names; an old name fails the build with a clear message.
34. **English eyebrows are now capitals** (for example "SESSION 1 · SETTING THE COURSE"), following the system's caption style. The previous design notes asked for sentence case.
35. **Reference screenshots are now out of date for colour and type.** `reference/screens/` still shows the earlier navy and orange look. The ACCEPTANCE items that say "matches `reference/screens/...`" are now checked for layout and content only. New reference screenshots can be taken from the current build if useful.

## G. Wording aligned to the session 1 deck (10 Dec 2026)

Source: "ZIM LEADING FORWARD, session 1" deck, v18. Only the participant-facing terms and phrasings were taken from it; no facilitator notes were copied into the app.

36. **Terms changed to match the deck:**
    - "פוקוסים" and "תחומי מיקוד" became "מיקודים".
    - "תמונת ההצלחה" became "תמונת הניצחון".
    - The focus task is now titled "התכנית המנהיגותית שלי". Slide 44 shows it is the same worksheet: focus, what success looks like, guiding value, first step, what I stop doing.
    - The insight task is now "תובנה אחת".
    - The values task description now says "ערכי הליבה".
    - The checklist is titled "משימת יישום עד המפגש הבא".
    - Session 1's subtitle is "תפיסת תפקיד ניהולית".
    - Hebrew subtitles were added for sessions 2–5.
    - "תוכנית" is now spelled "תכנית", as in the deck.
37. **"ממונה" instead of "המנהל/ת" for the participant's own boss.** The deck consistently says "ממונה". Since the participants are managers themselves, "למנהל/ת" was ambiguous. The task tag now reads "לממונה" and the note reads "להצגה לממונה".
38. **Values are now in Hebrew, and there are 30 of them.** *Decided 10 Dec 2026: Hebrew.* The app used to offer 20 English values. The deck's printed value cards hold 30 Hebrew values: the same 20 plus אמפתיה, לקיחת בעלות, למידה, יעילות, שירותיות, שותפות, איזון, פשטות, נאמנות and חדשנות. The chips now list all 30 in card order, so any card a participant picks in the room is available on the phone. Participants can still type a value in English.
39. **One guiding value or several per focus?** The deck's plan has a single column, "הערך שמוביל אותי". The app lets a participant tag a focus with one or more of their 3 values. To keep behaviour unchanged, the label reads in the plural: "הערכים שמובילים אותי". *Decision needed:* keep multi-select, or limit it to one value to match the worksheet.
40. **Gender-inclusive forms kept.** The deck writes in the masculine ("המנהל שאני בוחר להיות"). The app keeps its inclusive forms ("המנהל/ת", "בוחר/ת", "לוקח/ת"), per the voice rule in DESIGN.md.
41. **English captions unchanged.** "The manager I choose to be, a year from now" and the English session names follow the deck's English program name and were not changed.


## H. Ship and program name at the top of every screen (10 Dec 2026)

42. **Masthead on every screen after Welcome.** At the client's request, the ship and the program name now appear at the top of My journey, the session hub, every task and the journey pass. The My journey and session headers moved from ZIM Blue to white below the masthead, so a screen never has two blue blocks in a row. This departs from the approved mockup's layout for those two headers. *Confirm the look on a phone.*
43. **Not pinned while scrolling.** The masthead scrolls away with the page. Pinning it would keep about 160px of a phone screen covered at all times, and on task screens it would sit over the fields while the keyboard is open. It stays fixed between screens (it is not rebuilt, so the ship keeps sailing). *If the client wants it pinned, a slimmer pinned bar (logo and name only) is the better option.*
44. **Welcome intro line covers the whole course.** *Client wording, 10 Dec 2026:* "חמישה מפגשים, מסע אחד, ויומן אחד לתעד בו את כל מה שחשוב לכם." The previous line listed session 1's outputs (תמונת הניצחון, ערכים, תובנות, מיקודים), which do not describe sessions 2–5. Program-level copy should stay session-neutral.
45. **Program renamed to "ZIM Lead Beyond".** *Client decision, 10 Dec 2026.* The name comes from `program.json`, so it changed everywhere it is shown: the Welcome eyebrow, the masthead, the journey pass header, the page title and the installed-app name. It is written "ZIM Lead Beyond" (capitalised like the previous name); on screen it appears in capitals. The session 1 deck reference in §G keeps the deck's own title. *Confirm the capitalisation and whether the deck and other program materials will carry the new name too.*

## I. Session 2: team map (31 Dec 2026)

46. **Session 2 is open** (decided 31 Dec 2026), ahead of final content approval. The points below can still change in `program.json`. Keep the ids of profiles and levers as they are: saved answers refer to them.
47. **Three levers** (אוטונומיה, מומחיות, משמעות). Another one, such as הכרה, is one line under `levers`; the ring redraws itself.
48. **More than one profile per person** is allowed. `multiProfile: false` limits it to one.
49. **Three people to start with** (`firstPicks`), and one action field per person.
50. **Profile colours** follow the deck and need ZIM marketing's approval, or `tone: "soft"` (see DESIGN.md).
51. **Still missing for session 2:** its date, a between-sessions checklist, any further personal tasks, and links to group activities. Those sections stay hidden while empty.
52. **Earlier passes, now that session 2 is open.** "כרטיס המסע שלי" on My journey always opens the latest open session. Session 1's pass is then reachable only from the session 1 hub, and only if all its tasks are done. *Recommendation:* add a pass link to every open session's hub. Not changed here, since it affects session 1.
53. **Delete-all wording** is now general ("כל מה שכתבתם ביומן"), so it stays true as sessions add new kinds of data.
