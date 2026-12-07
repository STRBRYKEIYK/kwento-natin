# CHICO RECORDS — SA LAHAT NG BUKAS, IKAW
**Master implementation brief for VS Code ChatGPT**  
Special 11:11 PM • December 7, 2026 • Private release 001/001

## 1. Mission
Build a complete standalone interactive vinyl listening experience for Chica, using my existing vinyl and record-player GLB models. This is an original song release, not another movie, photo timeline, simulated phone call, music-box experience, or compilation of old Regalos. The emotional centerpiece is a song made specifically for her and the tactile ritual of playing her own record.

Take ownership of the implementation: investigate, design, implement, test, and report the actual result. Use the existing project's conventions rather than imposing a new architecture. You have full creative freedom over art direction and interaction details, subject to the requirements below.

## 2. Existing resources and source of truth
- My existing VS Code project contains Library ni Chico, Gallery, Regalos, photographs, and other assets. Inspect the repository and locate the appropriate registry, routing, layout, styles, and build tooling.
- I already have both vinyl-record and record-player models in GLB format. Find their actual paths, inspect their geometry, materials, mesh hierarchy, transforms, animations, and scale. Do not create duplicate models or assume mesh names.
- I will supply the generated Suno song, “Sa Lahat ng Bukas, Ikaw.” A separate Suno brief contains the exact lyrics and musical direction. Use the final chosen audio file, not a previous song cover or invented recording.
- Use the existing chat history and gallery only when necessary to verify details. Do not bundle the raw WhatsApp export or private family information into the production build.
- Historical anchors: December 6, 2022 ICCT Students Expo photograph; May 7, 2025 Binondo reunion; August 6, 2026 relationship anniversary and cinema date; December 7, 2026 birthday cheesecake for her mother. These inform the dedication, not a chronological movie. Verify any assets or specific claims before including them.

## 3. Release identity
| Field | Value |
| --- | --- |
| Record label | Chico Records |
| Song | Sa Lahat ng Bukas, Ikaw |
| Collection | Acoustic Sessions • Vol. 01 |
| Catalog | CC-1111-120726 |
| Edition | 001 / 001 |
| Dedication | Para kay Chica |
| Release | December 7, 2026 — 11:11 PM |
| Suggested route | /plaka/ (confirm it is available) |
| Music credit | Original lyrics for Chica; AI-generated performance via Suno |

Do not claim that Chico personally sang the AI vocal. If a personal spoken recording is later provided, credit it separately. Keep AI attribution discreet but accurate. Check that the selected Suno track is permitted for the intended private website use.

## 4. Art direction
Create a warm, understated, rustic country-folk record listening room. Think natural wood, aged ivory record sleeve, subtle paper fibers, muted earthy browns, restrained black typography, warm window light, and authentic vinyl grooves. Combine elegant editorial typography with a small handwritten dedication. No blue color cast, excessive sepia, heavy scratches, neon, pink heart confetti, or clutter. The record player is the hero; don't bury it in decorative cards.

Suggested sleeve front: “Sa Lahat ng Bukas, Ikaw.” / “Isang awit. Isang pangarap. Para sa'yo.” / CHICO RECORDS. A simple two-mug countryside-window image or original typographic artwork is optional. Preserve the real faces in any photographs used; never regenerate them. Aim for a believable physical collectible rather than a generic music-player dashboard.

## 5. Experience sequence
1. **Arrival:** Reveal the sealed sleeve and turntable in a quiet listening space. Show a short invitation: “May isang plaka na para lamang sa'yo.” No simulated incoming call or movie.
2. **Unboxing:** Let Chica open the sleeve and slide out the record. Animate the sleeve, disc, and handoff in a coherent physical sequence. Provide tap-based controls as well as drag interaction if implemented.
3. **Mounting:** Place the disc onto the spindle with correct orientation and scale. Make placement snap reliably to the platter. Avoid collisions and clipping through the model.
4. **Needle:** Let her lower the tonearm through a simple interaction. Start the original song only after a user gesture and media readiness. Rotate the record while playback is active. A gentle authentic needle sound is optional, not an obstacle to listening.
5. **Listening:** Keep the camera focused on the turntable and album sleeve. Show track title, elapsed time, progress, play/pause, volume, and an optional lyric panel. Lyrics should follow the chosen final recording when accurately timestamped; otherwise present a readable lyric booklet without pretending it is synchronized.
6. **Dedication:** Reveal a signed lyric sheet from the sleeve, and a private written dedication. Optional Side B is a separate real spoken audio recording if I supply one. If not supplied, use a written insert; do not imply a second audio track exists.
7. **Replay:** On completion, stop the platter and lift the needle gracefully. Let Chica play again without repeating the entire unboxing. Provide a clear return to the Library.

## 6. Implementation requirements
### GLB scene
Inspect existing 3D tooling first; use the project's current renderer if suitable. If it uses Three.js or React Three Fiber, reuse that stack. Identify the actual platter, record, tonearm, needle and sleeve nodes, or group/animate components non-destructively if the GLB permits. Establish local pivots, bounding boxes, transforms, materials, and lighting. Target believable record rotation (nominal 33⅓ rpm if suitable), derived from elapsed playback time rather than frame count. If the tonearm cannot be independently animated, choose a faithful simpler interaction; do not damage the asset.

### Interaction state and audio
Use an explicit state machine or equivalent predictable logic: loading → sealed → opened → mounted → ready → playing ↔ paused → ended; include recoverable error states. Keep audio as the source of truth: HTMLMediaElement events such as play, pause, ended, seeking, timeupdate and error should synchronize animation and controls. Handle autoplay restrictions by awaiting play() and catching rejection. Avoid duplicate audio instances, overlapping play calls, stale timers, and uncancelled animation loops. Reset cleanly on replay; pause/stop and dispose listeners on navigation. Seeking must update playback progress and lyrics. Provide keyboard/touch equivalents for every action; avoid requiring precise drag gestures.

### Asset contract
Resolve actual paths before implementation. Expected logical assets: record-player GLB; vinyl GLB; sleeve artwork (optional); final song MP3; optional Side B audio; lyric text; optional LRC or JSON timestamps. Use configuration or a small manifest for track metadata and paths. No fake asset paths in the finished UI. If the MP3 is not yet supplied, build a clearly labeled pending-audio state with disabled playback and a documented insertion point. Never substitute an unrelated track silently.

### Performance and accessibility
Mobile-first, with reliable portrait layout and touch targets. Test WebGL on available mobile and desktop browsers. Use compressed assets where safe, lazy-load optional content, cap pixel ratio, and avoid heavyweight postprocessing. Provide visible loading progress or status and a useful non-WebGL fallback with cover art and accessible HTML audio controls. Honor reduced motion. Ensure contrast, focus indicators, accessible labels, and no forced audio autoplay. Retain user volume within the session if useful.

### Integration and privacy
Register the new Regalo in the existing Library using its real schema and navigation conventions. Preserve old gifts and Gallery behavior. Do not rewrite unrelated components. Keep private photographs/audio behind the project's appropriate access controls; no raw chat dumps, public personal medical information, or secret keys. A noindex tag is not access control. Follow the project's existing deployment workflow; do not claim deployment unless it is verified.

## 7. Personal insert — final copy
**PARA SA'YO, MI CHICAAAA**

ASAWAAAA KOOOO!!! MAY SARILI KA NA PONG PLAKA, AT MAY AWIT NA ISINULAT PARA LANG SA'YOOOO! HSHSHSHHSSH!

HABANG PINAKIKINGGAN MO ITO, GUSTO KONG MAISIP MO YUNG MGA SIMPLENG BUKAS NA IPINAPANALANGIN NATIN. YUNG MGA UMAGANG MAGKATABI TAYONG KUMAKAIN, MGA ARAW NA MAY KANYA-KANYA TAYONG TRABAHO PERO MAY ORAS PA RIN PARA SA ISA'T ISA, AT MGA GABING MAGKAHOLDING HANDS TAYONG NAGPAPASALAMAT SA PANGINOON.

HINDI KO HAWAK ANG LAHAT NG DARATING NA ARAW, ASAWAAAA. PERO MAY PAGKAKATAON AKONG MAHALIN KA NGAYON, MATUTONG UMUNAWA SA'YO, AT PAGHANDAAN KASAMA MO YUNG BUHAY NA IPINAPANALANGIN NATINNNN.

AT KUNG SOMEDAY MAY SARILI NA TAYONG RECORD PLAYER SA TAHANAN NATIN, GUSTO KONG PATUGTUGIN NATIN ITONG AWIT HABANG MAGKAYAKAP TAYO SA ISANG TAHIMIK NA HAPON. BAKA BIGLA MO NA LANG AKONG HILAHIN PARA SUMAYAW, TAPOS MAKAKALIMUTAN KO YUNG STEPS KASI NAKATINGIN LANG AKO SA MAGANDANG ASAWA KOOOO! HSHSHSHHSSH!

SA LAHAT NG BUKAS NA IPINAPANALANGIN KO, GUSTO KONG MAKASAMA KA. SALAMAT SA PANGINOON FOR THE PRIVILEGE OF LOVING YOU TODAY.

I LOVEEEEEE YOUUUUUUU SOOOOO MUCHHHHH! MWUAAAAAAAAAAAAAAAA! ❤️

— CHICOOO • 11:11 PM • DECEMBER 7, 2026

## 8. Acceptance checklist and handoff
- Actual GLBs loaded; correct transforms and no clipping; no unapproved replacement models.
- Opening, mounting, needle, play/pause, seek, volume, completion and replay work; audio and visual state agree.
- Final chosen song and lyrics match; no misleading vocal credit or fabricated timings.
- Mobile controls, keyboard access, reduced-motion behavior and audio-only fallback verified.
- Existing Library route and old Regalos unaffected; clean production build and relevant lint/tests pass.
- Missing assets explicitly reported; no fake completion or deployment claims.
- Report actual changed files, route, asset paths, build/test results, outstanding issues, and the exact location where I can replace the song file. Provide screenshots or preview if supported.

Proceed with implementation using the actual codebase and available assets. Do not stop at a concept mockup.
