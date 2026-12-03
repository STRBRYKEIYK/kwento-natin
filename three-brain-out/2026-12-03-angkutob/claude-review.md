## Adversarial Review — Private Keepsake System

### 1. CRITICAL — Rules-release PATCH body likely silently fails to deploy privacy rules

**File:** `scripts/configure-keepsake-privacy.mjs` (the final PATCH call)

The release PATCH wraps the resource: `{ release: { name, rulesetName } }`. The Firebase Rules Management REST API `projects.releases.patch` expects the Release resource as the top-level body — consistent with the script's own `POST /rulesets` call which sends `{ source }` unwrapped. With the wrapper, the API likely ignores the unknown `release` field, returns 200, and leaves the old permissive ruleset active. The script logs success. All private documents and images remain client-readable.

**Fix:** Remove the wrapper and add post-PATCH verification:

```js
// Before
body: JSON.stringify({ release: { name: release.name, rulesetName: created.name } })
// After
body: JSON.stringify({ name: release.name, rulesetName: created.name })
```

Add read-back after the PATCH:

```js
const after = await firebaseRequest(`${base}/releases/${plan.release}`);
if (after.rulesetName !== created.name) throw new Error('Release update did not take effect');
```

### 2. MEDIUM — No post-deploy verification in configure script

**File:** `scripts/configure-keepsake-privacy.mjs`

Even independent of #1, the script never confirms the new ruleset went live. The publisher has `assertDenied` guards before and after writes; the configure script has none. A transient API issue or body-format mistake passes silently. Add a GET to the release after PATCH and assert `rulesetName === created.name`.

### 3. LOW — Unlock content fetch ignores AbortSignal

**File:** `src/pages/AngKutobRoute.jsx`, `unlock` function

`await load(id)` omits the signal parameter. If the component unmounts mid-fetch, the request completes uselessly. The generation guard prevents stale state writes, so this is a resource leak, not a data-integrity issue.

**Fix:** Thread an AbortController through unlock, pass its signal to `load(id, signal)`.

---

### Non-issues confirmed secure

- **Cookie:** HttpOnly, Secure, SameSite=Strict, path-scoped to the API — CSRF and exfiltration mitigated.
- **Session token:** 256-bit random; server stores only SHA-256 digest — no raw token at rest.
- **Password hash:** scrypt(N=16384, r=8, p=1) with 128-bit random salt, timing-safe comparison, serial queue bounded to instance memory.
- **Rate limiter:** Firestore transaction, 12 attempts/15 min per IP hash, checked before hash computation — no bypass via concurrent requests.
- **Error masking:** All failures return generic 503/401 — no config, stack, or existence leakage.
- **Origin enforcement:** Strict Set-based allowlist plus `sec-fetch-site: cross-site` rejection on all POST endpoints; undefined origin correctly denied.
- **Storage rules:** `root != '_private'` with `match /{root}/{allPaths=**}` covers all depth including single-segment paths.
- **Comment-count regex** `/^\s*allow\s/gm` correctly counts rule-language `allow` statements (anchored to line start, multiline flag), fixed from the prior mid-line false-positive bug.
- **Publisher pre-flight:** `assertDenied` checks both config doc and content subcollection before and after writes; correctly catches permissive rules (would see 200 or 404 instead of 403).
- **Download token check:** Verifying absence of `firebaseStorageDownloadTokens` on GCS upload response prevents public download URL generation.
- **Image serving:** `Content-Type: image/png` + `X-Content-Type-Options: nosniff` + `Cross-Origin-Resource-Policy: same-origin` — no MIME confusion or cross-origin embedding vector.

**Bottom line:** Finding #1 is the one that matters — if the PATCH body format is wrong, the entire privacy boundary is theatre. The publisher's `assertDenied` would catch this on subsequent runs, but only if publish runs after configure. Verify by reading back the release after PATCH.
