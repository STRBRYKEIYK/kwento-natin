# Calendar improvement recommendation — 2026-11-29

Assessment only. No application changes, tests, notifications or deployment were performed. Primary scope: React Library calendar and its Date Tayo integration.

## Actual contributors

- Codex: inspected source, assessed functional correctness/integration and adjudicated findings.
- Claude: independent source-bundle review via Claude CLI. Its raw response invents headings called Brain1/Codex and Brain3/Gemini; those headings are part of one Claude response, not additional model executions.
- Gemini: UI/UX consultation through Antigravity desktop (displayed model Gemini4NeonHigh), honoring AGENTS.md. Standalone Gemini CLI was attempted once and rejected as unsupported. Antigravity saw a source-behavior summary, not an independently rendered screenshot.

## Recommended release order

| Priority | Change | Value and scope |
| --- | --- | --- |
| 1 | Stable month navigation and explicit agenda scope | Preserve browsed month/selection during remote updates; add Ngayon and month/year picker; label month agenda separately from all upcoming events. |
| 2 | Honest invitation/date/sync states | Separate proposal from confirmed countdown; readable Yaya pa lang/Kumpirmado status; local-only, syncing and retry states must match actual acknowledged writes. |
| 3 | Tap any day to plan | Open a selected-day slip and carry its date into the existing scheduler. Keep milestone planning date-specific too. |
| 4 | Exact-plan respond/edit links | Open the selected plan, retaining return context. Inline mutations can follow once actor, cancellation, notification and concurrency behavior is shared. |
| 5 | Recoverable syncing and shared calendar rules | Fix one-shot healing failures; preserve drafts on recovery; use shared merge/status utilities and an explicit Philippine date policy. Preserve queued unsynced data and cancellation tombstones. |
| 6 | A better completed-date memory flow | Optional attendance check, exact PETSA destination, meaningful photo failure messages; later build a unified memories timeline. |

Small first release: navigation, countdown/status correction, sync feedback and date/id deep-link support. Next: contextual mutations and completion tracking. Antigravity owns visual/interaction design; Codex integrates and verifies.

## Antigravity visual direction

Keep hanging paper, moss/ivory and red ink. Enlarge controls and improve marker legibility without overcrowding day cells. Use selected-day detail sheets, Ngayon, readable status, a distinct invitation ribbon and an agenda associated with the visible month. Preserve existing Google Calendar/Apple/Outlook export, maps, checklists and budget information.

## Later features worth considering

- On-this-day memory resurfacing and a past-date timeline linked to PETSA.
- Shared availability and alternate-day suggestions.
- Custom recurring milestones and optional subscription feed.
- Per-date end time/duration: current exports assume three hours.

Defer two-way Google sync, drag-to-reschedule and extensive calendar modes until the core two-person planning loop works reliably.

## Evidence and disagreements

- Month reset: src/pages/LibraryPage.jsx:943,984-988.
- Countdown can select proposals: src/pages/LibraryPage.jsx:620-625,912.
- Empty days noninteractive: src/pages/LibraryPage.jsx:866-870.
- Generic action destination: src/pages/LibraryPage.jsx:794; scheduler handles only open=dates at apps/date-scheduler/src/App.jsx:1127.
- Failed writes marked attempted too early: src/pages/LibraryPage.jsx:1038-1040; scheduler saves are best effort at apps/date-scheduler/src/saved.js:56-63.
- Browser-local day versus export PH+8: src/pages/LibraryPage.jsx:21-23 and functions/src/shared/calendar.js:3-23.
- Duplicate merge implementation: src/pages/LibraryPage.jsx:33-56 and functions/src/shared/dates-core.js.
- Existing export: functions/src/shared/calendar.js:79-127. ICS contains alarms, Google template contains no alarm parameters; avoid promising provider alarm delivery or automatic reschedule propagation.
- Reject Claude's suggested mandatory VTIMEZONE fix: timestamps end in Z, so these are UTC rather than floating time. RFC5545 section3.3.5 recognizes UTC as an absolute date-time form. See https://www.rfc-editor.org/rfc/rfc5545#section-3.3.5 . The device-local Library day calculation is a separate issue.
- Reject Claude's proposed dropping old queued offline saves: silently discarding unsynced plans is unacceptable; failed items must remain recoverable.
- Treat Claude's photo-size claim as an unverified usability hypothesis. Shrinking already caps dimensions at1280px before subsequent reductions, and server validation caps decoded JPEGs at1.5MB (functions/src/validation.js:24). Better error distinctions are justified; merely raising limits needs actual failing image samples.
- Gemini's attendance endpoint assumption is unsupported by the supplied code. Completion status is new work, not existing behavior.
- Prefer exact-plan deep links before duplicating all scheduler mutations in Library; Antigravity favored fully inline actions. This preserves implementation scope and existing lifecycle semantics.

## Validation for implementation

Exercise background updates while browsing/editing, proposal versus confirmed ordering, selected-day and exact-id routing, offline/500/reconnect recovery without duplicate notifications, cancellation across devices, Philippine midnight from other timezones, draft survival, keyboard/focus/reduced-motion behavior and mobile tap targets. Verify exports in real calendar clients without claiming automatic two-way sync.

Confidence: high for source-cited behavior, medium for final product flow until implemented and visually tested. No reliable rendered desktop/mobile audit was obtained.
