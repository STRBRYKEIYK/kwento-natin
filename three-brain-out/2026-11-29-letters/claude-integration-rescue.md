Here are three whole-line anchors — match the full line, insert adjacent, so no partial-line context is needed.

**1. main.jsx — lazy import.** Anchor (last const):
`const KwintasModel = lazy(() => import('./pages/KwintasModel.jsx'));`
Insert a new line immediately **after** it:
`const LettersPage = lazy(() => import('./pages/LettersPage.jsx'));`

**2. main.jsx — route.** Anchor (whole line, unique):
`          <Route path="/333" element={<Navigate to="/aircon" replace />} />`
Insert a new line immediately **before** it:
`          <Route path="/letters" element={<LettersPage />} />`

**3. libraryData.js — SULAT page.** Anchor the whole kwintas object line (ends `iw: 1200, ih: 900 },`) — it is the last entry before `] },`. Insert a new line immediately **after** that full line:
`    { title: 'Mga Liham', blurb: '...', href: '/letters', made: '2026-11-29', stamp: 'NOV 29', img: '/menu/img/letters.svg', iw: 1200, ih: 900 },`

Why safest: each anchor is a complete, unique single line; you only add trailing-comma-terminated lines, never split existing ones. No surrounding context required, so partial-line drift can't recur.
