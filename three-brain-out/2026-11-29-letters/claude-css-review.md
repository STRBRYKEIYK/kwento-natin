No tools used — pure CSS read. Findings below.

## Blocking

**1. Lightbox breaks if portaled outside `.lt-page` (`.lt-lightbox`, `.lt-lightbox-close`, `.lt-zoom-btn`, `.lt-lightbox-img`)**
All `--lt-*` tokens are declared only on `.lt-page { … }`. A `position: fixed; z-index: 900` overlay is almost always React-portaled to `document.body`, i.e. *outside* `.lt-page`. Custom properties inherit through the DOM, not the stylesheet, so inside a portaled lightbox every `var(--lt-surface)`, `var(--lt-red)`, `var(--lt-line-strong)`, `var(--lt-paper)` resolves to its invalid/initial value — borders vanish, text/background colors collapse (control labels, close button, zoom readout become unreadable or transparent). Hardcoded hexes (`#201a15`, `#fcf7ee`) survive, which will look half-styled. Either scope tokens to `:root`/`.lt-lightbox`, or guarantee the lightbox renders inside `.lt-page`.

**2. Keyboard focus ring missing on zoom controls — same root cause (`.lt-page :focus-visible`)**
The only focus style is `.lt-page :focus-visible`. If the lightbox is portaled, the zoom +/−/reset/close/nav buttons (an interactive, keyboard-driven UI) get no visible focus outline. Hoist this rule to also cover `.lt-lightbox :focus-visible`.

## Passing (verified, not blocking)
- **No cropped originals:** every image (`.lt-selector-thumb img`, `.lt-photo-trigger img`, `.lt-pin-thumb-btn img`, `.lt-memory-trigger img`, `.lt-lightbox-img`) uses `aspect-ratio: 4/3` + `object-fit: contain` matching the 2560×1920 source — letterboxed, never cut.
- **375px layout:** `.lt-shell` → 18px padding; `.lt-hero`, `.lt-stage-body`, `.lt-board-grid`, `.lt-pin-slots`, `.lt-selector-grid`, `.lt-secondary-controls` all collapse to one column at the 760/1040 breakpoints; flex rows use `flex-wrap` + `min-width: 0`. No horizontal overflow found.
- **Zoom scrolling:** `.lt-lightbox-viewport.is-zoomed` sets `overflow: auto; max-height: 68svh` with image `max-width/height: none` — pans correctly.
- **Global leakage:** none. Every rule, keyframe, and media-query selector is `.lt-`-prefixed; no bare element selectors escape scope.

Minor (non-blocking): many uppercase labels at 9–9.5px (`.lt-back-text span`, `.lt-postmark-stamp small`, `.lt-slot-kicker`) sit below comfortable mobile legibility.
