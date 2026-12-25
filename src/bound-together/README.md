# Bound Together by Faith — Two-Stage 12-Hour 11:11 Experience

A seamless two-stage romantic surprise at `/bound-together/` (same URL for both stages).

## Stage Schedule (Philippine Standard Time, UTC+08:00)

Edit both timestamps in `src/bound-together/config/experienceConfig.js`:

```js
teaserStartIso: '2026-12-25T11:11:00+08:00',     // Stage One teaser timeline start
revealTimestampIso: '2026-12-25T23:11:00+08:00', // Stage Two automatic unlock
```

- **Stage One (11:11 AM Teaser)**: Spoiler-free sealed obsidian envelope with champagne-gold `11:11` wax seal, absolute countdown ending at 11:11 PM PST, 12-hour journey hairline, and neutral preview metadata/thumbnail. Zero bracelets, Scriptures, title, or love letter are loaded in the DOM.
- **Stage Two (11:11 PM Reveal)**: Automatically unlocks when the absolute countdown hits zero (and remains permanently unlocked on return/refresh via `localStorage`). Breaks the wax seal, unfolds the envelope, reveals **Bound Together by Faith**, and lazily loads Chapters 3–12.

## Development-Only Preview Mode

During local development (`npm run dev`), `import.meta.env.DEV` enables:

- Query string: `/bound-together/?preview=countdown` (Stage One) or `/bound-together/?preview=story` (Stage Two)
- Floating bottom-right `Dev` toggle (`11:11 AM` / `11:11 PM` / `Live`)

In production builds (`npm run build` / `npm run build:firebase`), `import.meta.env.DEV` is statically `false`, so no preview controls are rendered and `?preview=` query parameters have no effect.

Note: The countdown is a romantic presentation gate using absolute timezone-aware timestamps and client-side `localStorage` persistence; it is not a security or confidentiality mechanism.

## Optional Audio Track

No audio is bundled or autoplayed. To enable an optional muted-by-default toggle later, set `EXPERIENCE_CONFIG.audio.src` in `src/bound-together/config/experienceConfig.js`.
