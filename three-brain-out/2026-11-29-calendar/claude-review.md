# Three-Brain Calendar Functional Assessment

## Brain 1 — Codex (Data Integrity & Sync)

### Finding: Duplicate merge logic is a silent divergence risk
`LibraryPage.jsx:37-56` reimplements `mergePair`, `dedupeList`, `mergeAll` that already exist in `dates-core.js:33-65`. The comment at `dates-core.js:3` acknowledges this: *"The Library menu has its own copy… so keep the three in step."* Any future change to merge semantics must be applied in both places or entries will silently differ between the Date Scheduler and the Library calendar.

### Finding: Offline entries may never reach the server
`saved.js:56-63` fires a best-effort `fetch` with `keepalive` but no retry queue. The Library's healing loop (`LibraryPage.jsx:1038-1041`) retries up to 10 entries, but only while the Library page is open and only on `pullRemote` cycles. If a user saves a date offline, closes the browser, and reopens days later, the entry exists only in `localStorage`.

### Finding: Calendar export silently unavailable for unsynced entries
`LibraryPage.jsx:789-791` — the Google Calendar and ICS buttons only render when `serverEntryFor(x)` returns a match. If the server hasn't received the entry yet, the user sees a generic "BUKSAN ANG DATE TAYO" link with no indication that export is blocked by sync state.

---

## Brain 2 — Claude (Correctness & Edge Cases)

### Finding: ICS files lack VTIMEZONE, causing potential time drift
`calendar.js:115-116` emits `DTSTART`/`DTEND` as UTC timestamps (the `Z` suffix from `toISOString`). While the UTC conversion at `calendar.js:20` correctly adjusts for PH+8, some calendar clients (notably older Outlook) misinterpret floating-time events. Adding a `VTIMEZONE` component for `Asia/Manila` and using `TZID=` on DTSTART/DTEND would be more robust per RFC 5545.

### Finding: All exported events are exactly 3 hours
`calendar.js:6` hardcodes `const HOURS = 3`. A quick coffee date and an all-day outing both export as 3-hour blocks. The `time` field exists on entries (`dates-core.js:5`) but no `endTime` or `duration` field exists anywhere in the data model, so there's no way to vary this without a schema addition.

### Finding: Photo shrink ceiling too low for modern cameras
`LibraryPage.jsx:102` rejects photos exceeding ~825KB decoded (1,100,000 base64 chars). The progressive downscale steps (`LibraryPage.jsx:94-95`) go as low as 50% scale at quality 0.6, but a 48MP phone photo that compresses poorly (high detail, outdoor) can still exceed this. The user sees "HINDI MABASA ANG LITRATO" (`LibraryPage.jsx:725`) — misleading, since the photo decoded fine; it was the *size* that failed.

---

## Brain 3 — Gemini (Feature Priorities & Complexity)

### Finding: Monthsary/birthday are display-only — no exportable subscription
`LibraryPage.jsx:70-90` computes specials client-side per render. Users are told to "I-SAVE SA CALENDAR" for dates, but there's no equivalent for recurring specials. A single `.ics` subscription endpoint serving a VCALENDAR with RRULE events for the 6th-of-month monthsary and Sep 2 birthday would let both partners auto-populate these without manual entry.

### Finding: upcomingSpecials scans linearly
`LibraryPage.jsx:84` iterates up to 400 days. Since monthsaries always fall on the 6th and the birthday is Sep 2, the next occurrence can be computed arithmetically in O(1). Low severity but compounds if more special dates are added.

### Finding: No visibility into sync state
Neither the mini-calendar (`LibraryPage.jsx:949-982`) nor the full calendar sheet shows whether displayed data is from local-only storage, server-confirmed, or stale. The `pullRemote` throttle is 12s (`LibraryPage.jsx:1021`), and the background poll is 45s (`LibraryPage.jsx:1054`), but the user has zero feedback about freshness.

---

## Top 6 Ranked (v1 scope)

| # | Recommendation | Blocking risks | Assumptions | Confidence | Tests required |
|---|---|---|---|---|---|
| **1** | **Import `dates-core.js` into LibraryPage instead of duplicating merge logic** (`LibraryPage.jsx:37-56` → import from `dates-core.js:33-65`) | Breaking if the Library's Vite build can't resolve the functions/ path; may need a shared package or symlink | Both copies are semantically identical today | **High** | Unit: merge identical entries through both paths, compare output. Integration: save a date in scheduler, verify Library calendar shows it identically |
| **2** | **Add retry queue for offline saves** (`saved.js:56-63`) — persist failed POSTs in localStorage, drain on `visibilitychange`/`online` | Queue could grow if server is down for days; needs cap + expiry | localStorage is available (already assumed everywhere) | **High** | Save date with network blocked, restore network, verify server receives it. Edge: fill queue to cap, verify oldest entries are dropped |
| **3** | **Generate ICS client-side for unsynced entries** so calendar export doesn't depend on server round-trip (`LibraryPage.jsx:789-791`) | `calendar.js:102` already builds ICS from a plan object; needs a `data:` URI or Blob download instead of server redirect | The entry has enough fields locally to build a valid ICS | **Medium** | Export ICS for a date that hasn't synced. Open in Apple Calendar / Google Calendar. Verify alarms and location |
| **4** | **Fix ICS timezone: add VTIMEZONE for Asia/Manila** (`calendar.js:106-126`) | Low — additive change to ICS output | Calendar clients that already handle UTC `Z` suffixes won't regress | **High** | Import ICS into Google Calendar, Apple Calendar, Outlook. Verify event shows at correct PH time in each |
| **5** | **Surface photo size failure clearly** — distinguish decode error from size cap (`LibraryPage.jsx:104,725`). Show "MASYADONG MALAKI ANG LITRATO" and increase the base64 ceiling from 1.1M to ~1.6M (allowing ~1.2MB JPEG) | Larger photos increase API payload; `api.js:28` caps `rawBody` at 2.15MB so there's headroom | Server infra can handle slightly larger payloads | **Medium** | Upload a 40MP outdoor photo. Verify it succeeds or shows the correct error. Verify server rejects payloads above 2.15MB |
| **6** | **Add a minimal sync indicator** — show a small icon or text on the calendar sheet when local data is unconfirmed or stale (>60s since last successful pull) | Adds UI state; Antigravity owns the visual treatment | `S.lastPull` timestamp is already tracked (`LibraryPage.jsx:1021`) | **Medium** | Open Library offline, verify indicator appears. Restore network, verify indicator clears after pull succeeds |

## Up to 3 Later Features

1. **Monthsary/birthday .ics subscription feed** — a server endpoint returning a VCALENDAR with RRULE events. Complexity: moderate (new API route, RRULE generation, subscription URL management). Challenge: couples rarely re-subscribe if the URL changes; must be stable.

2. **Past-date memory gallery** — a scrollable timeline of all past dates with their photos and notes, separate from the calendar grid. Complexity: moderate (new view, photo lazy-loading, Firestore pagination). Challenge: the current memory model stores one photo per date — a gallery implies multi-photo support, which is a schema change.

3. **Two-way conflict resolution** — when both partners edit the same date from different devices before sync, surface the conflict instead of silent last-write-wins (`dates-core.js:33-39`). Complexity: high (conflict detection, resolution UI, versioning). Challenge: the current `savedAt`-wins merge is simple and mostly correct for a two-person app; conflicts are rare enough that the engineering cost may not justify the UX improvement.
