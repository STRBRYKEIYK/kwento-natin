## Code Review: GantsilyoPage Bundle

### 1. HIGH — Dev-mode model path 404
**GantsilyoModel.jsx:8**
`const MODEL = \`${import.meta.env.DEV ? '/public' : ''}/models/gantsilyo.glb\``
Vite serves `public/` contents at root. In dev, this resolves to `/public/models/gantsilyo.glb` which 404s. Same bug on line 24 for `dracoDecoderLocation`. Production path is correct; dev is broken.

### 2. MEDIUM — Draco decoder set after custom element upgrade
**GantsilyoModel.jsx:21-25**
The dynamic `import('@google/model-viewer')` registers the custom element as a side effect. All existing `<model-viewer>` nodes upgrade synchronously during module evaluation — before the `.then()` callback sets `dracoDecoderLocation`. With `loading="eager"`, the upgraded element begins fetching immediately. If the .glb uses Draco compression and the response arrives before the microtask sets the decoder path, decoding fails silently. Move `dracoDecoderLocation` assignment into a module-level side effect or set it before the element enters the DOM.

### 3. MEDIUM — `aria-pressed` on non-togglable buttons
**GantsilyoPage.jsx:~line 341, 383**
Flower buttons set `aria-pressed={isDiscovered}` but clicking a discovered flower never un-discovers it. ARIA spec requires `aria-pressed` buttons to be togglable. Screen readers will announce "pressed" with no way to unpress, which is misleading. Replace with `aria-current={isActive || undefined}` for the selection state, or drop `aria-pressed` entirely and convey discovery through the label text.

### 4. MEDIUM — No `min-height: 100vh` fallback
**GantsilyoPage.css:28-29**
```css
min-height: 100svh;
min-height: 100dvh;
```
Browsers that don't support `svh`/`dvh` (pre-2022 mobile WebViews, older Samsung Internet) get no `min-height` at all — the page may not fill the viewport. Add `min-height: 100vh;` as the first declaration so it serves as a baseline.

### 5. LOW — `overflow-x: clip` without fallback
**GantsilyoPage.css:30**
`overflow-x: clip` has no `hidden` fallback for older engines. Unlike `hidden`, `clip` doesn't create a scroll container, which is preferable — but browsers that don't recognize `clip` ignore the declaration entirely, leaving horizontal overflow uncontained. Add `overflow-x: hidden;` before the `clip` line.

---

**Not flagged:** Mobile card clipping (noted as known/pending). No privacy regressions found — no third-party tracking, no exposed PII, photo served from first-party Firebase Storage. Model file (.glb) is served from same origin. Test coverage is solid: flower deduplication, letter focus, shortcut bypass, retry isolation, and stale-event rejection are all verified.
