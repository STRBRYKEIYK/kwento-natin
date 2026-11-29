# Calendar first release — implemented locally

Date: 2026-11-29, Asia/Manila.

## Delivered

- Stable calendar month and selected day during remote updates, with Ngayon, month/year selection, larger day/navigation controls, keyboard focus restoration and progressive agenda disclosure.
- Month-scoped agenda with an explicit all-upcoming mode. Confirmed dates and milestones drive the next-event card; invitations have a separate notice and readable status.
- All calendar days open a day sheet. Future empty days and unplanned milestones carry the selected date into Date Tayo.
- Saved-plan links focus the exact plan, including older past records outside the previous five-record list. Missing/cancelled IDs are explained. Calendar return links retain day/month context; changing the day while editing returns to the changed date.
- Durable, bounded-batch retry outbox using existing local/server date keys and a new pending key. HTTP failures are not acknowledged; unacknowledged records are not dropped. New edits survive older in-flight request completion, and server-normalized content is compared canonically. Existing newer remote cancellation wins over stale local copies.
- Sync state and retry feedback, including an explicit browser-storage failure state. Storage-blocked saves can still reach the server through a memory fallback. Web Locks coordinate flushes across supporting same-origin tabs. Retries only call the date-storage endpoint and do not send notifications.
- Shared Philippine day/countdown and plan-date/ID validation rules. The month picker and planning use the existing API's 2025–2040 range.
- Memory drafts survive calendar refresh. A formerly unsynced date can retry saving; a changed server ID on a 404 retry no longer dereferences null. Late memory responses cannot replace a different day's open draft.
- Existing maps, budget, checklists, calendar export, photos, books and letters remain available. Export copy describes a calendar copy and avoids guaranteeing Google alarm settings or automatic reschedule propagation.

## Design and review provenance

The UI/UX follows the prior Antigravity/Gemini calendar consultation in antigravity-design.md. Codex integrated that direction into the existing components. A direct Antigravity IDE implementation handoff encountered a workspace-trust prompt, and desktop input could not reliably submit a replacement task. No trust/security settings were changed. The handoff brief is marked closed to prevent a delayed duplicate implementation.

Claude independently reviewed the implementation and the updated sync mechanism. The first review found one real memory404 retry crash, which is fixed and regression-tested. Its suggested missing-month issue was disproved by initialization order and the return-context tests: renderCalendars initializes api.update before return-context openDay. The other acknowledgement concern was explicitly retracted in its own response. The final focused sync review reports no blockers.

Scheduler test setup initially mixed nested React18/framer-motion with the root React19 renderer. Claude rescue identified the externalized dependency boundary. Root Vite dedupes React, and Vitest inlines framer-motion so its imports resolve through Vite. This keeps real scheduler components in the interaction tests and leaves the separate scheduler production build intact. Vitest's documented externalization/inlining behavior: https://main.vitest.dev/config/server.html .

## Verification

- Full frontend suite: 29 files / 114 tests passed.
- Final focused calendar/scheduler/retry suite: 4 files / 17 tests passed, after the final integration changes.
- Final production Firebase build passed, including all five linked apps and six Hosting outputs.
- Final npm run test:firebase passed: 7 API tests plus source consolidation and Hosting checks (137 files, 70MB output).
- git diff --check passed; only repository line-ending notices were emitted.
- A transient encoding issue in the new labels was corrected; the affected labels were checked for replacement question marks.

Browser inspection was stopped by the user with physical Escape. No further computer-control calls were made. Rendered desktop/mobile visual QA therefore remains unverified; automated interaction tests and production builds passed. The local preview server is available at http://127.0.0.1:4173/ while its process remains running. Preview does not run the Firebase API, so its offline status is expected.

No deployment, Git commit, live date mutation or real notification was performed.

## Deferred as planned

Fully inline accept/reschedule/cancel, attendance tracking, memory timeline, custom milestones/subscriptions, shared availability, variable duration and two-way calendar sync remain later releases. Existing timestamp-based conflict semantics are retained; this does not add a collaborative conflict-resolution product.
