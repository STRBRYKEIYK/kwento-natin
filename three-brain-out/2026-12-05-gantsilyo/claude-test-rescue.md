## Diagnosis

**No application bugs.** All 4 failures are stale test expectations after Gantsilyo was appended as REGALO page 6 (total 38).

### libraryData.test.js — 3 fixes needed

1. **Line 20**: `toHaveLength(37)` → `toHaveLength(38)`
2. **Line 79**: REGALO expected array needs `'/gantsilyo'` appended after `'/avocadoria'`
3. **Line 95**: `resolveLibraryTarget('regalo', 99)` clamps to last page — `page: 5` → `page: 6`

### GantsilyoPage.test.jsx — 1 fix needed

4. **Line 39**: `getByRole('link', { name: /BUMALIK SA LIBRARY/ })` finds **two** elements — a `.gnt-back-link` in the header and a `.gnt-footer-link` in the footer. Both point to `/?book=regalo&p=6`. **This is correct UI** (two navigation paths back). Fix: use `getAllByRole` and assert length 2, or scope the query to one.

### Source review correction

August 6 → December 6 = **four months** (Aug, Sep, Oct, Nov → Dec). The prior review incorrectly said May. The kicker text "BISPERAS NG IKA-4 NA BUWAN" (eve of the 4th month) is accurate.
