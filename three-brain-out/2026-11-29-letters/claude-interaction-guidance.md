# Letters Interaction Contract (advisory — for Antigravity to implement)

**Core principle:** one artifact on screen at a time. Every action happens *on the paper*, not on a control strip. State lives in the object; chrome is one contextual prompt plus quiet utilities (close, back, read closer, pin).

**Letter_1 — kraft envelope (single continuous object)**
Stages map to supplied photos, advanced by direct manipulation of the current region:
`closed → flap(opnA) → avocado insert(opnB) → full letter(opnC)`. Tap/click the **flap** to lift it; tap/pull the **emerging note** to draw it out; tap the folded **insert** to unfold. Each step animates from the prior frame (spatial continuity), never a slideshow cut. `back` is a small affordance exclusive to letter_1, flipping the closed envelope only. Verbatim `LETTER_PARAGRAPHS` render as readable paper at opnC — **never regenerated, reflowed-away, or paraphrased**; the copy mentions a computer and stays untouched.

**Letter_2 — tri-fold scrapbook**
`clsd → opnA → opnB`. Open each panel by tapping that panel's edge; folds hinge in place. No back affordance (none exists). Real photo textures; heart/sticker detail from originals.

**Pinning & board reveal**
Each letter has one small pin affordance (`aria-pressed`, toggle pin/unpin). Drag-to-pin optional *only* with equal tap+keyboard paths. The corkboard — `BOARD_PHOTO`, header, section, slots, previews, jump controls — stays **fully absent** in DOM until *both* IDs pinned. One pin shows only a quiet count/hint ("1 of 2 pinned"), no cork texture, no empty frame. Both pinned → board animates in once; unpin either → board unmounts, desk + remaining letter stay usable. On restore, reveal only if both persisted IDs are pinned.

**Location truth**
Authored copy, alt text, captions, metadata, intro use *head of bed* (e.g. "Ang corkboard sa ulunan ng higaan ko"). The invented computer-desk location appears nowhere authored. Only the verbatim message is exempt.

**Keyboard/touch parity**
Flap/note/insert/panels are focusable buttons with Enter/Space = tap. Pin togglable by keyboard. Lightbox: Escape closes, focus trapped, opener focus restored, background inert, scroll lock cleaned up, current stage preserved on enlarge. Respect `prefers-reduced-motion` (cross-fade, no travel).

**Pitfalls to avoid**
- Fixed short heights cropping opnC handwriting — let the letter size to content.
- Recreating/distorting handwriting via CSS — crop real photos; keep full originals in lightbox.
- Rendering an empty board as "coming soon."
- Persisting pin state but revealing board on a single ID.
- Duplicate pin buttons / state chatter / stage-chip lists.
- `localStorage` blocked → show honest save-failed status, keep interaction working.

**Acceptance checks**
1. One pin → no cork pixel anywhere; two → board appears once.
2. Unpin one → board gone, desk usable.
3. opnC shows message verbatim, uncropped.
4. No authored string references the computer/desk.
5. Full flap→note→insert reachable by keyboard alone.
6. Letter_2 exposes no back control.
7. Reload restores exact stage + pin truth.
