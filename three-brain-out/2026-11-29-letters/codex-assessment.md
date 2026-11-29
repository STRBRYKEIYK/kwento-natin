Recommendation: preserve the exact original images as the source of truth and treat each photographed fold as a finite state. Antigravity owns the presentation. Codex verifies data, routes, media delivery, pin persistence and keyboard operation.

Blocking risks: letter_2 has no back photo; its two opening stages must not inherit letter_1's three-stage navigation. Enlarging must retain the selected photo. Corrupt or unavailable localStorage must not crash or falsely claim saved pins. Photo dialogs must restore focus and scroll state. Cloud media needs full-byte integrity checks and correct production URL rewriting.

Assumptions: browser-local pin persistence is sufficient; the user requested no shared pin database. The photographed corkboard is a real memory reference alongside the interactive board. All nine photos are 2560 × 1920 and are preserved byte-for-byte. Letter appearance and typography decisions remain with Antigravity.

Confidence: high on asset mapping and routing after media hashes and Library integration tests; interaction and visual confidence depend on the completed Antigravity implementation and browser checks.

User rejection supersedes the initial dashboard: interaction must be on the physical letter artifact rather than a large photograph with duplicate control panels. The board is located at the head of the bed and must be absent until both pins are set. Antigravity received docs/letters-interaction-refinement.txt after the user's correction. Prior passing tests are insufficient for acceptance of the revised flow.

Tests required: both letters through every stage; close/back/return; stage-preserving enlargement; independent pins across reload; malformed and blocked storage; focus trap, Escape, unmount cleanup; responsive desktop/mobile; exact supplied message; invitation metadata and live chunk/media hashes.
