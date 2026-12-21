# Antigravity: zero-scroll cinematic screens, remove the numbered menu

## Latest direct user requirements — supersede the earlier wizard brief

The user dislikes that the new wizard still requires scrolling and explicitly wants each screen to fit desktop and mobile viewports. They also explicitly HATE the numbered menu shown in their screenshots: the `01–10` button grid/rail beneath the progress bar, including the mobile5×2 version and desktop10-button version.

Implement both changes together. Antigravity owns design/UI/UX, source changes, and release. Work entirely through background files/terminal/headless tests. The user is doing other work: do not control their desktop, mouse, keyboard, foreground windows, or existing browser tabs.

The older `docs/doomsday-clock-wizard-brief.md` permitted vertical scrolling and prescribed a step rail. Those details are now obsolete. The latest direct user instructions take precedence. Preserve the six authentic chapters, clocks, optional private journey, and letter; replace the presentation and navigation.

## 1. Remove the numbered menu completely

- Delete the visible01–10 step-button rail/grid from mobile AND desktop. Remove its markup, obsolete CSS, and tests expecting that interface. Do not simply make the same numbered grid smaller, horizontally scrollable, hidden behind another step rail, or relocated elsewhere.
- Remove the stacked combination of category tabs + scene counter + progress row + numbered buttons. It consumes too much of the phone screen before content appears.
- Design minimal cinematic navigation: a concise current chapter title and clear Previous/Continue actions. Use meaningful scene names. The final step should offer Replay and Library.
- Keep direct access to Clocks, Journey, and Letter through a discreet named menu or another compact accessible design. Do not replace the disliked rail with a second large row of chapter cards/pills.
- A subtle progress indication can remain if it earns its space; no large numbered stepper or numbered-grid motif. Do not make step counts the dominant visual treatment.
- Keyboard/focus handling and progress announcements can remain semantic and accessible without exposing a numeric control matrix.

## 2. Build actual viewport-sized screens

One active scene must fit within the available visible viewport, including the compact header, any active-sharing control, content, and navigation. The page must not require vertical or horizontal scrolling at the verified desktop/mobile sizes.

Current causes to replace:

- `.dc-page` currently uses `min-height:100dvh`; this establishes a minimum rather than a finite available height.
- The opening scene still stacks a hero, primary dial, artwork/actions, and a separate showtime area.
- Section-scale padding, poster sizes, and the tall navigation stack are carried over from the long-page design.
- The full letter and journey forms/status/map are too much for a single phone-height screen without more deliberate content paging.
- Previous audits chiefly checked horizontal overflow. A page can pass those checks while still requiring a large vertical scroll.

Use a finite viewport shell, e.g. a `100dvh` layout with compact auto-height chrome and a `minmax(0,1fr)` central scene region; use safe-area insets and sensible fallbacks. Antigravity should choose the final composition. Derive art and panel dimensions from available HEIGHT as well as width, including short laptop screens and phone landscape. Browser address-bar changes must not leave actions outside the visible viewport.

No fake fixes:

- Do not merely apply `overflow:hidden` to the current long page. That would conceal content and controls.
- Do not introduce scrollable letter boxes, text panels, carousels requiring overflow scrolling, or nested scroll regions as a substitute. The user wants to use Next/Back instead of scrolling.
- Do not shrink the entire app using `transform:scale`, CSS zoom, tiny body text, or illegible clock digits.
- Do not delete story paragraphs, the full letter, essential booking facts, permission disclosures, or security controls merely to claim the page fits.
- Do not force browser fullscreen, lock orientation, or ask the user to change browser zoom.

## 3. Adapt the dense scenes deliberately

**Clocks:** both real clocks must be directly available from the opening experience. On generous desktop viewports, use a balanced single-screen composition. On phones/short screens, use compact genuine timers or an explicit named Date Day/Showtime switch within that scene, with both targets clearly distinguished. Do not stack two large poster stages vertically. Decorative posters and surplus eyebrow text should yield space to readable timers and controls. The opposite clock must remain easy to access. Never alter target times or render a fake countdown.

**Six story chapters:** preserve THE ROAD TO DOOMSDAY and all six named chapters. Show the story and artwork as height-aware cinematic compositions. On short viewports, reduce decorative image area first. If narrative genuinely cannot fit at readable size, split it into additional deliberate story screens with Continue/Back, preserving exact sequence and substance. Do not truncate sentences or hide the end of a paragraph. Keep meaningful titles instead of numbered chapter buttons.

**Movie-date pass:** fit the verified booking and reachable companion links in the active screen. Keep the official poster uncropped; reduce its area before compromising text. A named Details/Related Gifts subview is acceptable if needed on compact screens, navigated by buttons rather than scrolling.

**Journey:** use focused named views where necessary, such as Access, Share, and Map/Status, instead of piling a large cityscape, invitation form, disclosures, controls, two status cards, and a map into one phone scene. Preserve informed consent BEFORE invoking browser permission, server-bound identity, actual expiry, meaningful freshness/accuracy, and an always-accessible Stop Sharing control. Disclosure can be paged with explicit Continue before enabling; it must not be silently omitted or hidden after a sharing button. Do not make denying or skipping sharing prevent reaching the letter. Native map pan/zoom remains normal map interaction, not document scrolling. Keep map/status accessible without a long scrolling panel.

**Letter:** present the complete existing letter as readable consecutive pages with Previous/Continue, preserving paragraph order and all text. Adapt page capacity to available space/viewport and enlarged text; do not show all paragraphs inside a scrolling box. The letter remains directly accessible and independent of sign-in/permission. Track the current page meaningfully when revisiting; do not let font loading or a viewport resize lose text or skip paragraphs.

**On-screen keyboard:** invitation input and required actions must remain reachable when a mobile keyboard reduces the visible area. Adapt using appropriate visual viewport behavior and a focused form layout. Do not rely on page scrolling to uncover the Sign In button. Preserve the checkbox's consent text.

## 4. Preserve time, sharing, history, and source privacy

- Keep `useDoomsdayClock` and `useJourney` mounted once at route level. Additional content pages, clock switches, and named journey views must not reset timers, create duplicate watches, consume invitations again, extend consent, revoke normal active sharing, or bypass stopped-lease barriers.
- If sharing is active while another scene is shown, retain a compact actual sharing status/expiry and accessible Stop Sharing control in the viewport. It must fit along with the scene, not push the scene navigation out of view.
- Preserve automatic sharing/resume only AFTER initial participant consent/permission and within the original unexpired sharing window. Stop, expiry, logout, and denied/revoked permission remain authoritative. Use synthetic sessions and locations for testing; never request genuine GPS in development.
- Preserve hash/deep-link aliases and Back/Forward/refresh behavior, direct Journey/Letter access, Library return, previous-gift links, phase handling, and the real canonical booking.
- Existing midnight/showtime transitions must not force the user away from a story or letter page they are reading.
- Preserve readable body text (normally at least16px), tabular clock digits,44px touch targets, keyboard focus, reduced motion, and semantic headings. At increased text sizes, create more content pages rather than clipping or shrinking text.
- Keep the original dual emerald/steel/silver and ivory/platinum/gold art system. Cityscape is illustrative, map geographic data is real/local, and no sensitive locations/invitations/transcripts enter public content or URLs.
- Read `.local-doomsday-clock/STORY-CONTEXT-HANDOFF.md` for authentic source constraints and `.local-doomsday-clock/LATEST-RELEASE-VERIFICATION.md` for current lifecycle status. Do not reintroduce fixes for historical issues already resolved in c47ff1e. Keep any separate operational session follow-up distinct from this presentation refactor.

## 5. Verify VERTICAL fit and content reachability headlessly

Test EVERY scene and every new letter/journey/content subpage at minimum:

-320×568,360×640,375×667,390×844,430×932.
-667×375 and844×390 landscape.
-768×1024,1024×768,1280×720,1366×768,1440×900,1920×1080.
-390×844 with130% text, and a meaningful200% text case; use more content pages to preserve reading.

For each, after fonts/images settle, and again after scene/subpage navigation:

- Assert document/body scrollHeight <= viewport clientHeight +1px and scrollWidth <= clientWidth +1px.
- Assert all essential visible text, timer digits, scene actions, form fields, sharing Stop button, and attribution are within the visible viewport bounds. A body overflow rule alone is not a pass.
- Assert no text-content container requires its own vertical/horizontal scrolling. Exclude only the intentional geographic map pan surface from that rule, not the status/disclosure text around it.
- Confirm wheel/touch document movement does not shift the page. All content must remain reachable through explicit navigation.
- Assert body copy is readable, touch targets remain >=44px, no numbered01–10 rail exists, and the compact named menu can still reach Clocks/Journey/Letter.
- Verify full story and letter coverage: every original paragraph/word is available in the correct order across the rendered pages, with no omissions, duplication on navigation, or hidden clipped remainder.
- Verify keyboard and focus behavior, safe areas, browser viewport-height changes, and invitation-form behavior with a reduced visual viewport.
- Re-run the existing countdown, wizard-history, global Stop Sharing, stale-response, revoked-lease, no-GPS-before-consent, private-map, and previous-gift regressions.

Produce a repeatable headless verification script/report for vertical fit, not only screenshots or a claim of zero horizontal overflow. Update the implementation record with actual tested sizes and any limits. Do not claim a screen fits before measuring it.

After implementation passes the applicable tests, build and Firebase checks, commit/push and deploy to `chica-keicodes-dev` under standing release authorization. Verify the live new layout using background/headless checks. No desktop takeover.
