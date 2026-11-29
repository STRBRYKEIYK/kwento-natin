## Review: Calendar History Fix

**No blockers found.** The implementation is sound. Notes below.

---

**`calendarHistory.js:6-15` — merge spread preserves upstream fields (OK)**
`mergeCalendarMemories` spreads `...previous` before overwriting `iso/label/blurb/href`, so properties like grid-marker flags from initial PETSA_DATES entries survive subsequent cloud/upload merges. Correct.

**`calendarHistory.js:19` — today boundary is inclusive for memories, exclusive for plans (LOW)**
`memory.iso <= today` includes today's album in history; `plan.date >= today` excludes today's confirmed plan. Defensible (photos exist, today hasn't ended), but the asymmetry could surprise: a day with both a memory and a confirmed plan shows as history by the memory path but the plan is omitted from `day.plans`. If `petsaCard` ever renders plan details alongside the memory, today's plan would be missing. Not a bug today — just a boundary to be aware of.

**`LibraryPage.jsx:1013-1017` — two async merges race safely (OK)**
Album fetch and Firestore `getDocs` both read `S.petsaMap` then write it back via `mergeCalendarMemories`. Since the merge spreads the current map, whichever resolves second captures the first's data. No loss.

**`LibraryPage.jsx:898` — cross-month grid jump on history click (OK)**
`iso.slice(0,7) !== monthKey()` correctly detects month mismatch and re-renders the grid before opening the day detail. Good fix for the reported missing cross-month past view.

**`PetsaPage.jsx:336` — effect dependency change (TRIVIAL)**
`[searchParams, allDates]` replaces `[searchParams, allDates.length]`. Runs the effect on any array identity change, not just length changes. Correct (handles reorder/replacement), marginal extra runs if `allDates` isn't memoized upstream.

**`PetsaPage.jsx:336-338` — `date` param takes precedence, no fallthrough to `d` (OK)**
`petsaIndexFromSearch` checks `date` first, returns -1 for a valid-but-unmatched date without trying `d`. Intentional per the test at `calendarHistory.test.js:30`. Old `?d=N` links still work.

**`calendarHistory.js:30-31` — `petsaIndexFromSearch` correctly bounds-checks `d` (OK)**
Rejects non-numeric, rejects out-of-range. Returns -1 → `setGalleryIdx(null)` → no gallery opened. Safe.

**Status filtering** (`calendarHistory.js:22`): `statusOf(plan) !== 'confirmed'` correctly excludes `proposed` and `cancelled` from happened history. Matches the stated requirement.

**No data mutation**: `mergeCalendarMemories` returns a new object; `S.petsaMap` is reassigned, never patched in place. `PETSA_DATES` array and plan records are read-only. Clean.

**AbortController cleanup** (`LibraryPage.jsx:1087`): properly aborted on dispose. No leak.
