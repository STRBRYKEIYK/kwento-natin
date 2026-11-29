## Focused Review — date-sync.js + calendar-state.js

**No blockers found.**

The `_base` mechanism is sound. `enqueueDate` captures the server fingerprint at first edit and preserves it on re-edits (`previous?._base`). `acknowledge` correctly retains a queued entry when fingerprint or savedAt diverge from the acknowledged version, then advances `_base` to the acknowledged fingerprint — so the next sync iteration knows what it's diffing against.

**Lost edits:** The push loop re-reads the outbox each iteration and skips entries whose fingerprint/savedAt changed since the loop snapshot. This prevents posting a stale version. `acknowledge` only removes an entry when both fingerprint and savedAt match the posted version — a concurrent `enqueueDate` during the POST survives with updated `_base`. The `readLocalDates` savedAt bump (`server.savedAt + 1`) ensures the pending revision wins in `mergeLists` display. All correct.

**Stale cancellation resurrection:** The recovery clause guards with `(entry.savedAt || 0) > (server.savedAt || 0)` — a local cancellation only re-enqueues if strictly newer. A server-side cancellation with higher savedAt is never overwritten by a stale local proposed plan. The push loop's `server.savedAt > entry.savedAt && fingerprint(server) !== entry._base` correctly yields to a newer unknown server state.

**Acknowledgement errors:** HTTP failures (`!result?.ok`) skip acknowledge and set `failed = true`, leaving the entry queued. The batch cap (`.slice(0, 20)`) bounds network work without dropping tail entries.

**calendar-state.js:** Manila offset is fixed UTC+8 (no DST in PH — correct). Input validation on dates, months, and IDs is tight. `schedulerLink`/`libraryReturnUrl` only emit validated params.

**Verdict:** Ship-ready. The in-flight edit preservation, conflict resolution, and fallback storage paths are all exercised by the test suite.
