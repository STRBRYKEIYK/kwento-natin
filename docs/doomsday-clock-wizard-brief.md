# Antigravity: turn The Doomsday Clock into a cinematic step-by-step experience

> Superseded for viewport fit and navigation by `docs/doomsday-clock-viewport-fit-brief.md`. The latest user instruction requires ZERO scrolling and removal of the numbered01–10 menu on all screens. Earlier permission for natural scene scrolling and the numbered step rail below no longer applies. Preserve the source, privacy, and functional requirements that remain compatible.

The user requests a wizard instead of the current long scrolling page. Implement that change inside the existing `/doomsday-clock/` route. Antigravity owns all design/UI/UX and the release. Codex supplies source context and background verification. Work through files, terminal commands, and headless tests; do not take over the user's desktop, mouse, keyboard, existing browser windows, or other applications.

Inspect the current working tree before editing; preserve other contributors' changes. This brief references current HEAD `ca75145`, but use the latest actual files rather than resetting to that revision. Do not create a second website or replace the existing gift routes.

## Desired experience

Show one deliberate cinematic scene at a time, with clear previous/next controls and meaningful chapter progress. The story should feel like opening a succession of connected gifts on a phone. Let each supplied illustration and short piece of personal narrative have room to breathe. Antigravity should own the final visual treatment and motion.

Use a practical default scene sequence based on the existing content:

1. **THE DOOMSDAY CLOCK** — immediate usable Classic midnight clock and independent Imperial showtime clock; both exact targets clearly labeled.
2. **THE PROMISE** — Babawi Tayo Next Time.
3. **THE INVITATION** — Our Avengers: Doomsday date.
4. **TWO SEATS, FINALLY** — G1 and G2.
5. **DOOMSDAY GREEN** — the matching color Chica suggested because she knew green is Chico's favorite.
6. **TWO MORE SLEEPS** — the December 21 excitement and gratitude that inspired this 11:11 surprise.
7. **THE CONVERGENCE** — two people, one destination; anticipated reunion, no invented outcome.
8. **OUR MOVIE DATE** — the collectible pass, full film poster, confirmed booking, snacks, calendar, and links to previous gifts.
9. **OUR JOURNEY** — independently authorized optional private sharing, actual local map, status and consent controls.
10. **ISANG LIHAM MULA KAY CHICOOO** — the freely accessible warm ivory letter and replay/Library actions.

This is a suggested sequence for the requested wizard, not a reason to duplicate content or create ten mandatory gates. Adjust grouping if Antigravity finds a clearer phone experience, while preserving all six distinct connected story chapters and direct access to the functional clocks, journey, pass, and letter. THE ROAD TO DOOMSDAY must be the actual name of the story sequence, not only a small eyebrow above a differently titled section.

## Navigation and reading requirements

- Previous/Next and chapter navigation must be usable by touch and keyboard, with visible focus and comfortable44px targets. No autoplaying chapter progression, forced timing, mandatory swipe gestures, or required full-screen mode.
- Keep a concise route to the clocks and direct access to Journey and Letter. A reader must not click through every chapter to reach them.
- Display meaningful current chapter/progress, with semantic `aria-current="step"` where appropriate. Focus the new scene heading after deliberate scene navigation and announce the scene change once; never announce clock seconds continuously.
- Show one active scene in the reading flow. Do not merely add a step bar to the existing all-sections scrolling document. Inactive scene controls must not remain tabbable or read by assistive technology.
- Allow natural vertical scrolling within the current scene when a short viewport, enlarged text, the full letter, or the live journey controls need it. Do not crop narrative, shrink body text, lock all body scrolling, or hide actions below an unreachable viewport.
- Avoid nested wizards and unnecessary confirmation screens. Preserve original fan-inspired atmosphere without making the experience feel like a form or onboarding checklist.
- Preserve refresh and browser Back/Forward behavior. Use safe, meaningful scene IDs in the URL; no credentials or private coordinates in any URL or saved navigation state.
- Support the existing deep links: `#clocks`, `#screening-clock`, `#pass`, `#story`, `#chapter-promise`, `#chapter-invitation`, `#chapter-seats`, `#chapter-green`, `#chapter-sleeps`, `#chapter-convergence`, `#journey`, and `#letter`. These can resolve to the appropriate wizard scene. Unknown hashes should gracefully fall back to the opening clock. Existing external invitation instructions already use `#journey`.
- Reuse the navigation/focus patterns from `src/naka-reserve/useReservationStory.js` if appropriate; do not change that older gift's behavior.

## Keep time and private sharing independent of scene navigation

- Mount `useDoomsdayClock` once for the route. Both clocks stay correct while their scene is inactive; navigating back must not reset timing or repeatedly create time-service requests.
- Midnight is `2026-12-23T00:00:00+08:00`; screening is independently `2026-12-23T14:45:00+08:00`. At Dec21 23:11PHT the clocks must show01d00h49m00s and01d15h34m00s respectively. Preserve timezone, suspension, device-time fallback, phase and archived-state behavior.
- A phase transition can update the visible clock/status, but must not forcibly jump away from the scene Chica is reading or interrupt input in the journey form.
- Preserve a single journey/session controller for the route. Mounting/unmounting scene UI must not create duplicate geolocation watches, issue new consent leases, replay invitations, silently revoke valid sharing, or erase the pending-stop barrier.
- The user explicitly wants **automatic sharing/resume AFTER each participant's initial consent and browser permission, only while their original consent window is valid and permission remains granted**. Normal scene navigation is not a new consent action. Browser-hidden state still pauses collection; denied/revoked permission or explicit Stop must stop it. No real GPS collection in development.
- If sharing is active while another scene is visible, keep an unmistakable compact sharing status, actual expiration time, and accessible Stop Sharing control available there. Privacy controls must not require stepping back to scene9. Use the actual server-authorized state, not a decorative badge.
- Countdown, stories, pass, and letter remain available without sign-in or location permission. Journey can always be skipped without judgment or loss of content.
- Lazy-load the real map only when its authenticated view is needed. Do not duplicate the private map in a second scene, export it, print coordinates, or send coordinates to external providers.

## Narrative and art preservation

Read these private local handoffs before revising text:

- `.local-doomsday-clock/STORY-CONTEXT-HANDOFF.md`
- `.local-doomsday-clock/RELEASE-REVIEW.md`

The V4 source and raw chat are research references, not publishing material. Keep them private. Preserve the existing six-chapter data and real booking. September/November milestones are recollections in the December19 recap. Chica suggested green; outfits remain ideas. The reported encouragement after her conversation with Mama is the immediate Dec21 emotional catalyst, conveyed through a minimal warm paraphrase, without publishing private family dialogue or circumstances. Sending earlier gifts does not prove a particular reaction or completed outfit selection.

Clean visible review-language notes such as `Curated celebration...` and `walang final matching look na inaangkin dito` into natural affectionate Taglish. They are review constraints rather than messages from Chico to Chica. Keep historical provenance naturally in date labels and short narrative, with factual detail in code comments or the private handoff.

Retain the combined emerald/forest/steel/silver and ivory/platinum/champagne gold visual system across every scene, navigation, dialogs, statuses, buttons, pass, and letter. Reuse the supplied responsive14 WebPs purposefully. The two companion posters are architectural concept art, not character portraits or official movie posters. Cinema-seat art is illustrative. The cityscape is imaginary and distinct from the actual map. Keep the existing approved film poster uncropped. Use gentle transitions with a reduced-motion alternative and no unnecessary new dependencies.

## Integration and release

Primary files are `src/pages/DoomsdayClockPage.jsx`, its scoped CSS, and the `src/doomsday-clock/` modules/tests. Preserve all three previous-gift crosslinks, Library entry/return behavior, safe metadata, slash variants, verified canonical booking and calendar link.

The unresolved lifecycle findings in RELEASE-REVIEW.md remain relevant; do not accidentally hide them with the new presentation. Keep any required security fixes and their regression tests reviewable in separate commits from the wizard visual refactor. No claim of completion based solely on existing passing tests.

Verify headlessly:

- Every scene can be reached, read, advanced/backtracked, revisited, directly linked, refreshed, and navigated via browser history. Letter is directly accessible. There is no mandatory authentication gate for public scenes.
- Correct heading focus, keyboard navigation, inactive controls removed from tab order, progress semantics, and reduced motion.
- Widths320/375/390/430/768/1440, short landscape viewport, enlarged text, safe-area behavior, no clipped text or horizontal overflow, reachable controls and adequate tap targets. Do not force all scenes to exactly one viewport when that damages reading.
- Clocks remain correct across scene changes, midnight and showtime; scene changes do not create duplicate timers/time fetches.
- With synthetic authorized sessions only: sharing automatically resumes within valid consent, scene navigation preserves it, global Stop works from every scene, expired/revoked sharing does not restart, no watch duplication, and no GPS request occurs on a fresh unauthenticated page. Deterministically test the multi-tab stop race from the review.
- Existing gifts, Library and calendar links remain functional. No private source, credentials, raw coordinates or current sharing data enters build output, metadata, analytics, logs or exports.

Run appropriate frontend/backend regressions, `npm run build:firebase`, `npm run test:firebase`, and secret checks. After verification, commit/push and deploy to the existing `chica-keicodes-dev` project under standing authorization; verify the live route using headless/background checks. Do not use desktop control or interfere with the user's foreground work.
