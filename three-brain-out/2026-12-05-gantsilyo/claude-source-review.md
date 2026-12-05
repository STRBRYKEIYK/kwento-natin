---

## Independent Review: Gantsilyo Keepsake (December 5, 11:11)

### Recommendation

**PROCEED** — the data file and design brief are well-structured, internally consistent, and emotionally coherent. The five-flower interactive mechanic plus letter reveal is a sound keepsake pattern. A few risks need attention before ship.

### Blocking Risks

1. **Photo path reuse from SideBySide.** `src: '/assets/sidebyside/chicabara-flowers.jpg'` — if any future cleanup or refactoring removes/renames SideBySide assets, this page silently breaks. Not blocking today, but a fragility. Consider aliasing or documenting the dependency.

2. **Smart-quote character in `GANTSILYO_FLOWERS` body strings.** Lines 28–32 use `SA'YO` and `MULA SA'YO` with a right single quotation mark (U+2019 `'`). If the rendering font or any CSS `text-transform: uppercase` path normalizes or strips these, display could break. Verify the chosen font renders `'` correctly at all sizes.

3. **No fallback for missing image.** The brief mandates the real photo be visible. If the image fails to load (CDN, path, or storage issue), there's no `onerror` or placeholder specified in the data contract. The implementer should handle this.

### Assumptions to Verify

- **Gift date is intentionally unspecified.** The brief says "exact gift date unknown" — the data correctly avoids claiming one. The memory date (September 12) is the *message* date, not the gift date. This is correct per the verified source quote.
- **"Four months" in letter paragraph 6** — "APAT NA BUWAN NA TAYO" implies a relationship start around May 2026. This is a letter excerpt, not an editorial claim, so it's source-faithful. No risk.
- **No new dependencies** — the brief explicitly forbids them. The data file is pure JS exports with no imports. Correct.
- **`libraryHref('/gantsilyo')` exists in `libraryData.js`** — not verified here (read-only scope), but this is the route integration's responsibility.

### Letter Extraction Quality

All 11 paragraphs are present. The letter opens with the characteristic voice, closes with signature and heart emoji. Uppercase throughout matches the brief's ALL-CAPS mandate. Line breaks in the final paragraph (`WITH LOVE,\nTHE MAN WHO...`) are properly encoded as `\n`. No truncation detected.

The five flower messages are **original curated appreciations**, not direct letter excerpts — this is the correct approach per the brief ("five appreciation messages"). They complement rather than duplicate the letter content.

### Accessibility Gaps (Brief-Specified, Verify in Implementation)

- `aria-pressed` on flower buttons
- Focus management when letter heading reveals
- `prefers-reduced-motion` handling for flower interactions
- 16px minimum on story/letter text
- "BASAHIN ANG BUONG SULAT" shortcut must be always-visible (no interaction gate)

### Confidence

**High (8/10).** The data is clean, the brief is unusually specific about accessibility and content guardrails, and the letter is faithfully extracted. The 2-point deduction is for the cross-page asset dependency and the untested smart-quote rendering.

### Tests Required

1. Image loads at `/assets/sidebyside/chicabara-flowers.jpg`
2. All 5 flower IDs are unique; each click increments progress exactly once
3. Letter renders all 11 paragraphs without truncation
4. "BASAHIN ANG BUONG SULAT" is visible and functional *before* any flower interaction
5. Smart quote `'` renders in body text at 16px across system fonts
6. 360px viewport: no horizontal overflow, all text readable
7. Keyboard: Tab through all 5 flowers, Enter/Space activates, letter heading receives focus on reveal
