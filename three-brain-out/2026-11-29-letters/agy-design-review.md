Review of [LettersPage.jsx](file:///C:/Users/keith/Documents/kwento-natin/src/pages/LettersPage.jsx) and [LettersPage.css](file:///C:/Users/keith/Documents/kwento-natin/src/pages/LettersPage.css):

### Top 5 Design Issues (Ranked by Impact)

#### 1. Heavy dark hotspot pills obscure the real paper artifacts
Always-visible dark badges (`rgba(31,25,20,0.78)`) sit directly over the flower seal, avocado insert, and—on the unfolded letter—stack twice at bottom-right ([LettersPage.css](file:///C:/Users/keith/Documents/kwento-natin/src/pages/LettersPage.css#L493-L579)). They interrupt the tactile illusion and duplicate `.lt-context-prompt`. Use warm translucent parchment cues that recede at rest and separate the tuck-back cue to bottom-left:
```css
.lt-hotspot-cue {
  padding: 6px 13px; font-size: 11px; letter-spacing: 0.1em;
  background: rgba(252, 249, 242, 0.88); color: #1f1914;
  border: 1px solid rgba(114, 80, 47, 0.28);
  box-shadow: 0 4px 14px rgba(31, 25, 20, 0.14);
  transition: opacity 0.2s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), background 0.2s ease;
}
@media (hover: hover) { .lt-hotspot-cue { opacity: 0.72; } }
.lt-hotspot:hover .lt-hotspot-cue, .lt-hotspot:focus-visible .lt-hotspot-cue {
  opacity: 1; background: #a9232f; color: #fffdf8; border-color: #a9232f; transform: translateY(-2px);
}
.lt-hotspot-pocket-tuck { justify-content: flex-start; }
```

#### 2. Broken unfold transition & tall-stage layout jump
`.lt-artifact-shadow-wrap` transitions `width` ([L328](file:///C:/Users/keith/Documents/kwento-natin/src/pages/LettersPage.css#L321-L354)), yet state classes change `max-width` (`260px → 500px → 760px`), so the scrapbook snaps abruptly. Tall unfolded letters also shove the utility bar below the fold. Animate `max-width` and cap height via the existing `--thumb-ar` property ([LettersPage.jsx](file:///C:/Users/keith/Documents/kwento-natin/src/pages/LettersPage.jsx#L98)):
```css
.lt-artifact-shadow-wrap {
  transition: max-width 0.42s cubic-bezier(0.22, 1, 0.36, 1);
}
.lt-artifact-paper {
  width: min(100%, calc(58svh * var(--thumb-ar, 1.3333)));
  transition: width 0.42s cubic-bezier(0.22, 1, 0.36, 1);
}
```

#### 3. Duplicated stage heading & flat utility-bar hierarchy
`.lt-switcher` and `.lt-stage-header` repeat the active letter title back-to-back ([LettersPage.jsx](file:///C:/Users/keith/Documents/kwento-natin/src/pages/LettersPage.jsx#L848-L881)), wasting ~64px above the fold. Below, all `.lt-utility-btn` pills carry identical weight ([L645-L693](file:///C:/Users/keith/Documents/kwento-natin/src/pages/LettersPage.css#L645-L693)) with no active press state. Visually hide the duplicate `h2` (keeping it accessible), demote secondary controls to ghost pills, and elevate `Idikit`:
```css
.lt-stage-header { justify-content: center; padding-bottom: 10px; margin-bottom: 14px; border-bottom: 0; }
.lt-artifact-title { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.lt-utility-btn { background: transparent; border-color: rgba(114, 80, 47, 0.24); transition: background 0.18s ease, transform 0.14s ease; }
.lt-utility-btn:active { transform: scale(0.97); }
.lt-utility-pin { background: #ecf2ea; border-color: #39513e; color: #293c2d; }
```

#### 4. Sub-11px micro-type & misaligned ruled paper
Multiple labels drop to `9px–10.5px` with `0.18em–0.24em` tracking, weakening legibility. On `.lt-letter-sheet`, `36px` ruled stripes fight `30.7px` (`15.5px × 1.98`) body leading ([L1043-L1112](file:///C:/Users/keith/Documents/kwento-natin/src/pages/LettersPage.css#L1043-L1112)), causing text to drift across lines. Enforce an `11px` floor and lock body copy to the `36px` grid:
```css
.lt-eyebrow, .lt-stage-whisper, .lt-utility-btn, .lt-back-text span, .lt-footer-center, .lt-footer-sign {
  font-size: 11px; letter-spacing: 0.13em;
}
.lt-letter-body { gap: 36px; }
.lt-letter-body p { font-size: 16px; line-height: 36px; letter-spacing: 0.01em; }
```

#### 5. Cramped cream lightbox & dated skeuomorphic corkboard
Four chrome bars inside a bright `#fcf9f2` modal squeeze the photo to `66svh` with no entry motion ([L1242-L1412](file:///C:/Users/keith/Documents/kwento-natin/src/pages/LettersPage.css#L1242-L1412)), while high-contrast dotted cork and glossy pushpins ([L754-L788](file:///C:/Users/keith/Documents/kwento-natin/src/pages/LettersPage.css#L754-L788)) clash with the refined *Instrument Serif* tone. Move the lightbox to an archival dark frame and mute the cork/wood finish:
```css
.lt-lightbox-dialog {
  background: #1a1512; color: #f7f1e6; border-color: rgba(244, 237, 225, 0.14);
  gap: 10px; animation: lt-soft-fade 0.22s cubic-bezier(0.22, 1, 0.36, 1) both;
}
.lt-lightbox-img { max-height: 74svh; }
.lt-cork-frame { padding: 10px; background: linear-gradient(145deg, #8b6644, #66472c); }
.lt-cork-surface { background-image: radial-gradient(rgba(78, 48, 22, 0.1) 1px, transparent 1px), linear-gradient(160deg, #caa377, #b5895b); }
```

---

### Overall Direction
The photography, die-cut polygons, and warm linen palette already carry strong emotional craft; the next leap is **editorial restraint**. Let the real physical paper dominate by stripping redundant chrome, softening on-photo affordances, and trading heavy CSS skeuomorphism for quieter gallery framing and fluid, viewport-bounded motion.

[exited with code 0]
