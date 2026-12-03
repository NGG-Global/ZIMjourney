# Open questions and working assumptions

Each item states the question and the choice made so work could continue. Items in section A need a decision or an action from the program team. Everything else is an assumption already built into the app; please confirm or correct.

## A. Needs a decision or action before launch

1. **Hebrew subtitles for sessions 2–5.** In `program.json`, the `subtitleHe` field for sessions 2–5 holds English text (e.g. "Leading and Engaging People"). Session 1 has Hebrew. The app renders the text as-is with `dir="auto"`, so nothing breaks. Hebrew subtitles should be supplied with each session's content.
2. **Hebrew session names are drafts.** The kit marks them as pending approval from the program lead. They are rendered as delivered.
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

Side-by-side comparisons at 390×844 were made for all eight screens. Layout, colour, type scale and motifs match. These differences are deliberate:

21. **Font.** The reference screenshots were rendered with a fallback font, not Rubik. Rubik is slightly wider, so some lines break a few pixels differently.
22. **Value chips are 44px tall** (mockup: about 40px) to meet the 44px touch-target rule in CLAUDE.md. Horizontal padding is 12px (mockup: 14px) so the three focus-value chips still fit on one row.
23. **Focus reminder thumbnail uses `contain`**, not `cover`, because SPEC says the photo is never cropped. A portrait photo shows with navy bars at the sides.
24. **Wave paths were made seamless.** The prototype's wave and header-edge paths were not periodic, so the drift animation would jump at the loop point. The curves were adjusted slightly to repeat cleanly. At rest they look the same.
25. **Settings gear** sits at the top inline-end corner of the My journey header, as SPEC §5 asks. The mockup does not show it.
26. **Line height** follows the browser default (`normal`), as the prototype does, rather than a global 1.5, so screen heights match the reference.
