# Naka-Reserve Sa'yo.

Route: https://chica.keicodes.dev/naka-reserve-sayo/

Released December 19, 2026 from commit `9d2608b` to main Firebase Hosting. Live asset hashes, generic metadata, complete narrative, library entry, thumbnail, and audio endpoint match on both the custom domain and `chica-keicodes-dev.web.app`. All eight viewport browser checks also pass against the deployed custom domain, including real audio and failed-audio fallback. The page and first chapter transition were additionally inspected in native Brave.

Six scenes connect the September 10 booking, September 25 reassurance, November 6 conversation, December 19 reservation, and the supplied final letter. Antigravity created the cinema, CSS seats, responsive layouts, and generic SVG cover. Codex integrated story data, fragment navigation, focus, music, countdown, library, metadata, and verification. Existing ticket and booking experiences are preserved.

Selected quotations were checked against the local WhatsApp archive. Screening facts were checked against the supplied PDF. Raw source files and booking credentials were not copied into the repository or release. Exact screening details are approved story content under the user's explicit request; the route is publicly accessible. Social metadata and the cover omit event details. The final letter uses the user's six supplied paragraphs verbatim.

## Verification

- 288 repository tests across 68 files pass. Twelve tests directly cover this experience. The library page count was updated; an existing Plaka test selector was synchronized with its unchanged visible label.
- Firebase build passes; all 28 backend tests, consolidation checks, and six-site build checks pass. No backend changes or new dependencies.
- Production Chromium verification passes every scene at 320x568, 360x800, 390x844, 430x932, 768x1024, 1024x768, 1440x900, and 1920x1080. Checks include actual content bounds, no hidden overflow, 44px targets, both seats, alternate letter control, replay, Back, refresh, keyboard focus, and reduced motion. Screenshots were visually reviewed on phone and desktop. This is viewport emulation, not a claim of physical iOS/Safari testing.
- Real Long Drive playback, pause/resume, persistence across scenes, cleanup on leaving, and failed-audio fallback pass. Audio begins off, uses one persistent element, and resolves through the existing build-time media resolver.
- Countdown tests cover the absolute Manila target before, at, and after showtime. Post-target wording describes a planned date without asserting attendance.
- Source and production-artifact privacy scans pass against identifiers extracted privately from the supplied PDF. Generic previews contain no seats, venue, showtime, or booking evidence.
- Local production test at 390x844, 1.6 Mbps download, 150ms latency, and 4x CPU slowdown: LCP 2.096s, CLS 0.0049, transferred resources about 139 KB. This is a local lab measurement, not field data. Avoiding the runtime media catalog removed about 219 KB from initial loading.
- Original layered CSS ambience is used instead of a documentary cinema photograph. Existing font fallbacks keep the story readable if external fonts fail.

## Release verification commands

Deploy only the main Hosting site in chica-keicodes-dev; retain the shared backend and compatibility sites. After deployment run `node scripts/verify-naka-reserve-live.mjs` to verify both the custom and Firebase hosts, asset hashes, complete story, letter, cover, library, and audio endpoint. Set `RESERVE_VERIFY_HOST` for production browser checks; `PLAYWRIGHT_MODULE` may point to an existing external Playwright installation.

## Ready-to-send WhatsApp introduction

*11:11 PM — NAKA-RESERVE SA'YO. ❤️*

ASAWAAAA KOOOO! MAY DALAWANG UPUAN POOO AKONG GUSTONG IPAALALA SA'YO NGAYONG GABIIII. MAY MGA SALITANG SINABI KO SA'YO NOON NA NAKAKATUWANG BALIKAN NGAYON, MAHAL KO.

HAPPY 11:11, MI CHICAAAA! I LOVEEEEEE YOUUUUUUU SOOOOO MUCHHHHH! MWUAAAAAAAAAAAA! ❤️

https://chica.keicodes.dev/naka-reserve-sayo/
