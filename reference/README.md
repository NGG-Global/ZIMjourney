# Reference: the approved mockup

- `screens/01-welcome.png` … `08-summary.png`: the 8 screens at 390×844, rendered with sample data. **This is the visual target.** The Rubik web font did not load when these were rendered, so the type in the screenshots is a fallback sans. The real app must use Rubik.
- `prototype.dc.html`: the source of the interactive mockup, built in a Claude Design canvas. **Do not ship or copy-run it.** Read it for exact values: colours, spacings, sizes, copy, the inline SVGs (ship, waves, compass, icons) and interaction logic.

## How to read `prototype.dc.html`
It is HTML with a small template layer:
- `{{ name }}`: inserts a value computed in `renderVals()` in the `<script type="text/x-dc">` block at the bottom.
- `<sc-if value="{{ flag }}">…</sc-if>`: conditional block. Each screen is wrapped in one (`isWelcome`, `isJourney`, …).
- `<sc-for list="{{ items }}" as="item">…</sc-for>`: loop.
- `onClick="{{ handler }}"`, `onChange="{{ handler }}"`: event bindings to functions returned by `renderVals()`.
- `class Component extends DCLogic`: React-class-like logic: `this.state`, `setState`, `renderVals()`.
- The logo `src="/_blob/…"` is the canvas's copy of `assets/zim-logo-white.png`.
- `data-props` (`startScreen`, `sampleData`, `focusMode`) were design-review switches. Only `focusMode` maps to a real setting (in `program.json`).

The mockup keeps state in memory only. The real app follows `docs/SPEC.md` (IndexedDB, autosave, export, PWA).
