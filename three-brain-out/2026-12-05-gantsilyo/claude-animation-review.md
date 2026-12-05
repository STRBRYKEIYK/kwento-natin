**No blocking bugs found.**

- **Source privacy**: Clean. Photo path is a public `/assets/` route; alt/caption are Filipino descriptive text, no private data exposed.
- **Media path**: `earlierPhotoSrc` uses `mediaUrl()` identically to the existing photo — consistent with the Storage asset pipeline. The hardcoded constant means the truthy guard always passes, which is fine.
- **Reduced-motion**: Petals get `display: none`, and the existing wildcard `animation: none !important` rule covers all new keyframes (float-gentle, hero-rise, bloom-pop, seal-breathe). No motion leaks.
- **Pointer interference**: Ambient layer has `pointer-events: none`. Photo hover is additive CSS only — no click/touch blocking.

Ship-ready. The five browser-verified notes are cosmetic, not functional.
