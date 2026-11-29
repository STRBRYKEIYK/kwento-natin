## Calendar First-Release Review

**No blockers found.** The outbox-based sync, cancellation handling, and deep-link round-trips are well-structured. Five actionable findings below.

---

**1. HIGH — `srv.id` null dereference in memory save 404 retry**
`src/pages/LibraryPage.jsx` : memorySection save handler

The closure captures `const srv = serverEntryFor(x)` at section-build time. The save button is no longer disabled when `srv` is null (intentional — the click handler now does its own lookup). But the 404-retry `.then` chain still accesses `srv.id`:

```js
return s2 && s2.id !== srv.id ? post(s2.id) : res;
```

**Scenario:** Date exists locally but hasn't synced. User opens memory section (`srv = null`). Click handler syncs, finds `currentServer`, POSTs. Server returns 404. Retry path evaluates `srv.id` → `TypeError: Cannot read properties of null`.

**Fix:** Replace `srv.id` with `currentServer.id` in the 404-retry comparison.

---

**2. MEDIUM — `acknowledge` leaves stale entries when only `savedAt` drifts**

`functions/src/shared/date-sync.js:44`

```js
queue.filter(x => x.id !== entry.id || fingerprint(x) !== fingerprint(entry) || x.savedAt !== entry.savedAt)
```

If the user does a quick save → the outbox gets `savedAt: T1` → `store()` calls `writeDates(upsert(readDates(), dated))` which merges the outbox into `DATE_KEY` → then `enqueueDate` writes the same content with the same `savedAt: T1` back to the outbox. No issue on that path. However, `acknowledge` is called with the entry **as it was at enqueue time**. If the outbox was re-read and re-written by an intervening `store()` for a *different* plan (through `readDates → mergeLists → writeDates` writing the full merged list to DATE_KEY then `enqueueDate` for the other plan), the outbox entry is untouched and acknowledges correctly. **On re-inspection this is sound** — mentioning it only because the three-way match (id + fingerprint + savedAt) is non-obvious and deserves a one-line comment.

---

**3. LOW — `S.activeMonth` empty on return deep-link, producing incomplete scheduler URLs**

`src/pages/LibraryPage.jsx` : return-context block after `void pullRemote(true)`

`S.activeMonth` is initialized as `''` and set in `api.update()` → `draw()`. The return-context code calls `openDay` before `api.update()` runs. Inside `buildDay`, links use `schedulerLink({ date: iso, month: S.activeMonth })`. With `S.activeMonth === ''`, the generated URLs omit `month=`, so the scheduler won't pre-navigate to the month the user came from.

**Scenario:** User is on December calendar, clicks a date, goes to scheduler, finishes, returns. The day sheet link to "BAGUHIN ANG PLANONG ITO" lacks `month=2026-12`. If the user clicks it, the scheduler opens at the default month instead of December.

---

**4. LOW — MyDates `refresh` callback lacks unmount guard**

`apps/date-scheduler/src/App.jsx` : MyDates component

The `refresh` callback (used by the retry button's `onClick`) calls `loadDates()` and unconditionally calls `setState`. The effect-based `update` function guards with `if (active)`, but `refresh` does not. In React 18 this is tolerated (no crash), but it sets state after unmount, which could cause stale data flash if the component re-mounts.

---

**5. LOW — 45-second interval in MyDates calls `visible()` which calls `update()` on every tick regardless of visibility**

`apps/date-scheduler/src/App.jsx` : MyDates effect

```js
const timer = setInterval(visible, 45000);
```

`visible` checks `!document.hidden` before calling `update`. But `setInterval` itself keeps running even when the tab is backgrounded (browsers may throttle but don't stop it). The `visible` guard is correct, so this is fine functionally — just noting that the naming suggests it only fires on visibility changes, while it also fires on the interval. No data issue.

---

**Summary:** One real crash path (#1, the `srv.id` null deref) that should be fixed before release. The rest are minor UX or hygiene items. No cancellation resurrection, no fake sync success, no data loss, no draft/focus destruction, and no deep-link regression beyond the missing `month` parameter in finding #3. The outbox+acknowledge pattern with fingerprint matching is solid and the tests cover the critical sync scenarios well.
