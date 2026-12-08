# Definition of done

## Functional
- [ ] First visit shows Welcome. After a name is entered and "עולים לסיפון" tapped, later visits open straight on My journey.
- [ ] The route shows 5 ports from `program.json`. Only session 1 opens. Setting session 2 to `"status": "open"` (or an `opensAt` in the past) makes it open with no code change.
- [ ] Session hub progress and the task checkmarks follow the completion rules in SPEC §2.
- [ ] Photo: camera and gallery both work on iPhone and Android. Portrait photos display upright. The stored image is ≤ 1600px on the long edge. Display never crops.
- [ ] Values: a chip fills the next empty slot, tapping it again clears it, a 4th chip shows the toast, typed values work, and Hebrew text aligns right with `dir="auto"`.
- [ ] Focus: 3 tabs, done checks per tab, full and short modes switch via `focusMode`, and connected-value chips reflect the 3 chosen values.
- [ ] Everything autosaves: kill the browser mid-typing, reopen, and the text is there (within about 0.5s of the last keystroke).
- [ ] The checklist persists.
- [ ] The heat map row opens the configured URL in a new tab.
- [ ] Journey pass matches `reference/screens/08-summary.png`. "שמירה כתמונה בגלריה" opens the share sheet on iOS/Android (Save Image works) and downloads a PNG on desktop. The PNG contains the photo, uses the app font (Assistant, per the ZIM Design System), and is sharp at 2×.
- [ ] Settings: renaming works. "מחיקת כל הנתונים" clears IndexedDB and localStorage after an in-page confirm.
- [ ] No network requests after load except same-origin static files (check the DevTools Network tab).

## Visual
- [ ] Screens at 390×844 match `reference/screens/01–08` in layout, colour, type and motifs. Differences are intentional and listed in `QUESTIONS.md`.
- [ ] RTL is correct everywhere: chevrons, padding, the rib strip on the inline-end edge, tab order.
- [ ] Holds up from 360px to 480px wide. On desktop it's a centred column.

## Quality
- [ ] `npm run build` has no type errors. No console errors or warnings in production.
- [ ] Lighthouse mobile: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95. Installable PWA. Works offline after the first load.
- [ ] Playwright smoke test: onboard → fill values + insight + focus (short and full) → reload → data persists → open pass.
- [ ] Deployed via GitHub Actions to GitHub Pages, and opens at `https://<org>.github.io/<repo>/`.
