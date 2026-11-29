# Codex calendar assessment

Recommendation: Deliver a small calendar navigation, status, and reliability release first; then connect selected-day planning to the existing scheduler. Antigravity owns the UI/UX specification. Assessment only; no application edits or deployment.

## Ranked functional improvements

1. Preserve the browsed month and selected day when data changes. `renderCalendars` resets all views via `reset` (src/pages/LibraryPage.jsx:943,984-988); remote changes and Firestore entries invoke it. The grid navigation only redraws the grid, while the list remains a global upcoming/past list (854,902-939). Choose and label month-scoped vs upcoming agenda explicitly.
2. Correct next-event semantics: distinguish pending invitations, confirmed plans, and milestones. `nextUp` selects the first upcoming noncancelled record without testing confirmation (620-625); the display labels any such record as the next date (912). Sent notifications are separate from acceptance and sync.
3. Add date-specific planning links and exact-plan action links. Unmarked days are spans (866-870); the milestone CTA goes to generic `/date` (756), and respond/edit/cancel all go to a generic saved list (794). The scheduler currently recognizes `open=dates` (apps/date-scheduler/src/App.jsx:1127), so new date/id routing needs implementation there too.
4. Make sync recoverable. Reads swallow failure (1022-1042); healing marks a record sent before checking success and does not verify HTTP status (1038-1040). An unsynced memory form starts disabled (720) and the open day is not automatically rebuilt when server data arrives. Preserve notes/photos while recovering; do not label a write saved until it is acknowledged or durably queued.
5. Use one explicit Philippine calendar-day policy and shared date rules. Browser today/countdown logic uses device-local time (21-23), whereas export uses UTC+8 (functions/src/shared/calendar.js:3-23). Date merge/status logic is duplicated in LibraryPage and shared dates-core. Verify existing records and cancellation tombstones before consolidating.
6. Clarify memory completion and export limits. Past confirmed dates expose memories based on date alone (761-797). Add optional explicit attendance/completion later. Exports already exist, but Google TEMPLATE does not set the two alarms promised by the Library copy; ICS contains VALARMs (functions/src/shared/calendar.js:79-89,120-121). UID changes when a plan is rescheduled (104), so exported copies are not live sync.

## Blocking risks

- Inline accept/reschedule/cancel needs existing actor/recipient and cancellation behavior preserved; this is larger than a navigation fix.
- Polling must not erase a memory or planning draft; retry must not duplicate notifications.
- A downloaded/imported event is a snapshot, not guaranteed provider synchronization or alarm delivery.

## Assumptions

- User is asking for evaluation and recommendations, not implementation.
- The primary calendar is the React Library calendar; Date Tayo is its planning companion.
- UI proposals come from Antigravity; no reliable live screenshot or rendered mobile inspection was obtained in this review.

Confidence: High for cited source behavior; medium for product preferences and proposed flow before hands-on mobile validation.

## Tests required to verify

- Browse another month, apply remote updates, retain month/selection/focus and unsaved draft.
- Earlier proposal plus later confirmed plan, same-day milestones, multiple events on one day, all-past plans.
- Selected date/id survives Library -> scheduler -> Library and refresh/back navigation.
- Failed GET/POST, HTTP500, offline/reconnect, stale IDs and cancelled records; no duplicate notification.
- Philippine midnight from devices in different timezones; leap day/year navigation.
- Google template versus ICS fields/alarms; reschedule semantics clearly communicated.
- Keyboard, focus return, reduced motion, day labels and mobile touch targets after Antigravity implementation.

## Later features

- A completed-date memory timeline with exact PETSA album links and anniversary resurfacing.
- Shared availability and gentle alternate-day proposals.
- Custom recurring milestones after the core plan lifecycle is reliable.
