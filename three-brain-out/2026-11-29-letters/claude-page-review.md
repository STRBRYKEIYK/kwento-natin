Independent review — no tools used, analysis only. Confirmed blocking issues cited by function.

## 1. Focus restoration silently lost after advancing in lightbox (BLOCKING)
The exact scenario you flagged is real. The main photo button `lt-photo-trigger` carries `key={`${activeLetter.id}-${currentView.key}`}`. `openLetterLightbox` stores that DOM node in `lastLightboxTriggerRef.current`. Inside the lightbox, `stepLightboxView` calls `updateLetterState`, which changes `currentView.key` → React **remounts** `lt-photo-trigger` under a new key and unmounts the stored node. On Escape, the `isLightboxOpen` effect cleanup runs:
```
if (triggerEl && triggerEl.isConnected) triggerEl.focus(...)
```
`isConnected` is now `false`, so focus is **not** restored and drops to `<body>` — broken modal focus contract (WCAG 2.4.3). The guard prevents a crash but masks the defect. A single "Susunod na yugto" click before closing triggers it. Fix: key the trigger by letter id only, or capture `document.querySelector`/a stable ref at close time instead of the keyed node.

## 2. Lightbox "yugto" nav steps into closed/back views (BLOCKING-ish, mapping)
`stepLightboxView` walks the full `views` array `[closed, back, stage0…]`. From stage 0, "⟵ Naunang yugto" (labeled *previous stage*) actually navigates to `back` then `closed`, and `getActiveView`/`updateLetterState` apply those as real letter states. So a user zoom-browsing backward **closes the letter** and the caption/label say "yugto". Counter should be scoped to `view === 'stage'` entries, or the nav relabeled. As written, stage/back mapping is leaky.

## 3. Lightbox browsing mutates desk + corkboard state (correctness/UX)
Because the lightbox has no local view state and `stepLightboxView` writes global `letterStates`, paging images in the modal silently advances the desk stage card AND the pinned corkboard thumbnail (`lt-pin-thumb-btn` reads the same `getActiveView`). Closing leaves the letter wherever the user paged to — surprising, and it re-fires `transitionTone` animations on hidden sections. The lightbox should keep an ephemeral index, not reuse persistent letter state.

## 4. Image fidelity: zoom only scales width, no pan affordance
`lt-lightbox-img` applies `style={{ width: `${zoomScale*100}%` }}` (up to 225%) with height auto and relies entirely on CSS `.is-zoomed` overflow for panning. There is no keyboard or touch pan handler in JS, so on mobile a zoomed handwritten letter is only readable if CSS makes the viewport scroll — otherwise the zoomed region is clipped and unreachable. Since the stated purpose is "basahin ang sulat-kamay," verify `.lt-lightbox-viewport.is-zoomed` is `overflow:auto`; if not, zoom is non-functional for reading.

## Checked, not blocking
- **Pin persistence** (`readPinnedStorage`/`writePinnedStorage`/`togglePinLetter`): dedupe, `VALID_LETTER_IDS` validation, SyntaxError→`malformed`, and status-copy mapping are all sound. No defect found.
- **Focus trap** `onWindowKeyDown` (Tab wrap, inert on `shellRef`, overflow lock) is correct; dialog renders outside the inert shell.

Priorities: fix #1 (accessibility regression) and #2/#3 (state coupling) before merge.
