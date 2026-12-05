NO BLOCKING REGRESSIONS.

**What the diff does:** Visual polish pass — progress track with fill bar, note-content reveal animation via `key`-driven remount, envelope fold/plaid/endmark decorations, hover transforms on dock buttons, selection state on appreciation card, memory-card decorative quote pseudo-element, orbit rotation to 180deg, and verify-script alignment with a new `gantsilyoData` chunk.

**Items reviewed, none blocking:**

- `overflow: hidden` added to `.gnt-letter-folded` and `.gnt-memory-card` — needed to contain the new `::before`/`::after` pseudo-elements; both containers have padding and no content that would clip. Validated by 360/390/1440 browser tests.
- `bundles[artifacts[5]]` concatenation — safe because `artifacts.every(Boolean)` asserts the chunk exists before reaching that line.
- `totalFlowers > 0` guard on progress fill width prevents division-by-zero.
- `key={activeId || 'intro'}` forces React remount per selection — intentional for the CSS entry animation; `'intro'` fallback is stable for the default state.
- Verify script env-var override (`GANTSILYO_VERIFY_HOST`) is additive and defaults to the existing two-host list.

Clean polish diff. Ship it.
