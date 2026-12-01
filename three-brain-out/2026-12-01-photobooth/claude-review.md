Here's the integration review. The queued Antigravity notes are confirmed valid; here are the additional material findings.

---

## CRITICAL: Three undefined references crash the page on load

`getFileKey`, `PHOTO_DESCRIPTIONS`, and `buildPhotoAlt` are used in the `allPhotos` useMemo but **never defined or imported** anywhere in `PhotoboothPage.jsx` or the project.

- `getFileKey` at `PhotoboothPage.jsx:209`, `:225`
- `PHOTO_DESCRIPTIONS` at `PhotoboothPage.jsx:219`, `:235`
- `buildPhotoAlt` at `PhotoboothPage.jsx:220`, `:236`, `:712`

This throws `ReferenceError: getFileKey is not defined` on first render, making the entire `/photobooth` route a white screen. All three tests in `PhotoboothPage.test.jsx` will also fail because `mount()` crashes.

The review notes (item 2) flagged the *design* problem (cloud-hashed URLs make filename lookup meaningless), but the actual state is worse: the functions were never implemented. They must be defined or replaced before anything else works.

## HIGH: `getFocusableElements` defined but never wired

`PhotoboothPage.jsx:56-63` defines the focus-trapping utility needed for queued note #1, but it's never called. The lightbox keydown handler (`:370-380`) only traps Escape and arrows. Tab freely moves focus behind the modal. Combined with `aria-modal="true"` on the lightbox (`:1178`), this actively misleads screen readers into expecting containment that doesn't exist.

## MEDIUM: No upload retry or partial-publish rollback

`publish-photobooth-assets.mjs:24` does a single multipart upload per file with a 180s timeout and `ifGenerationMatch=0`. If any upload fails (lines 26 throws), the catalog write at `:34-41` is never reached, leaving the catalog inconsistent with what's actually in the bucket. For 20 large media files over network, a transient failure during publishing is a realistic scenario with no recovery path.

## LOW: Emoji in letter breaks ALL CAPS visual contract

`photoboothData.js:165` — the closing line `MWUAAAAAAAAAAAA! 🥹❤️` contains emoji. The test at `PhotoboothPage.test.jsx:33` passes (`toUpperCase()` is identity on emoji), but the emoji visually breaks the otherwise strict uppercase typography enforced by `text-transform: uppercase` on the page.

---

**Summary**: The page cannot render at all due to the three undefined references — this blocks testing, deployment, and all other fixes. That must be resolved first. The focus-trapping stub is already written but needs to be connected. The publish script should be hardened before the Firebase release. All four queued Antigravity notes (lightbox focus trap, caption source, letter dating, implementation labels) are validated and remain correct.
