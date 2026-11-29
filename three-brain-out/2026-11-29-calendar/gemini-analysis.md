# Gemini via Antigravity — structured comparison

Standalone Gemini CLI failed: client no longer supported for Gemini Code Assist for individuals. Gemini contribution completed through Antigravity desktop; displayed model: Gemini 4 Neon High.

## Recommendation

Preserve Library warmth and the hanging red-ink calendar. Fix navigation, status clarity and contextual flows before adding delights. Preserve existing calendar exports in the day overlay.

Ranked priorities returned:

1. Preserve viewed month on polling; add Ngayon and month/year selection.
2. Inline respond/edit/cancel within the day overlay.
3. Make empty days tappable and prefill planning with the selected date.
4. Confirmed-only date countdown and separate pending-invitation ribbon.
5. Month-scoped agenda with optional all-upcoming mode.
6. Quiet sync failure/retry, legible legend and an explicit past-date attendance check.

Later: red-ink acceptance stamp; event-type filters; anniversary memory resurfacing.

## Blocking risks

- Background refresh wiping inline drafts.
- Cancelled/declined records leaving misleading hearts.
- Crowded mobile cells and status indicators.

## Assumptions

Gemini assumed existing endpoints support all inline mutations including attendance, that cache/Firestore loaders expose failure states, and that Codex owns integration/verification.

Codex adjudication: attendance is not an existing stored status in the supplied code; inline mutations and surfaced error states require implementation. Treat these as proposals, not confirmed capabilities. Existing cancellation filtering already removes cancelled records from calSet; ghost-heart warnings are a regression risk, not a newly verified defect.

Confidence reported: High. Evidence limit: consultation was grounded in the supplied source-behavior summary, not independent source inspection or a rendered visual audit.

## Tests required to verify

- Polling preserves browsed month and in-progress edits.
- Proposals never headline as confirmed next date.
- Selected-day planning and contextual respond/edit/cancel work end to end.
- Agenda follows selected month at desktop/mobile sizes.
- Attendance choice leads to the existing memory editor appropriately.
- Offline/Firestore failure is recoverable, cached dates readable, and export preserved.
