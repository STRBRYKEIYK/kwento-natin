## Review — capybara reunion animation

No **hard blockers**: load/retry/late-load/reduced-motion lifecycles are sound. The retry `key={attempt}` remount, the `status!=='loaded'` guard, the `element.loaded` fallback for cache-fast loads, listener cleanup, and the `wasTogether`/`previousOrbit` false→true capture gate all behave correctly. Two real correctness issues plus notes below.

### 1. "Reset through front" on multi-revolution drags — **High (verify in browser)**
This is exactly the scenario you flagged. The turn-to-facing sets a *fixed goal* (`-90deg`/`90deg`), but model-viewer's SmoothControls interpolates `theta` **linearly toward the goal without re-wrapping to the nearest equivalent angle**. `getCameraOrbit().theta` returns the *live, accumulated* azimuth — your test fixtures (`theta: 5.4`, `-4.7` rad) already exceed ±180°. If the user spins past a full turn, the live theta is e.g. 5.4 rad (~309°) and the goal is −1.57 rad, so `delta ≈ −7 rad` sweeps backward **through 0° (front)** instead of taking the short arc.

Your single-turn visual verification won't catch this — it only appears after cumulative same-direction drags. **Fix:** compute the facing theta relative to current so the arc is always shortest:
```js
const base = kind === 'chicobara' ? -Math.PI/2 : Math.PI/2;
const cur = element.getCameraOrbit().theta;
const goal = cur + Math.atan2(Math.sin(base - cur), Math.cos(base - cur)); // nearest equivalent
element.cameraOrbit = `${goal}rad 78deg 2.8m`;
```
This guarantees shortest-arc regardless of model-viewer's wrap behavior. **Test the multi-turn case explicitly before trusting the fixed-degree goal.**

### 2. Rapid toggle re-captures a mid-flight pose — **Medium**
`previousOrbit` is re-captured on every false→true transition from `getCameraOrbit()`. During a quick together→apart→together, the apart interpolation hasn't finished, so the second capture grabs an **intermediate animation frame**, not the user's real drag angle. Replay then restores a meaningless pose — breaking "replay restores saved angles." **Fix:** only capture when the prior transition settled, or latch the first-drag orbit and don't overwrite while an interrupted transition is in flight (e.g. skip re-capture if `!wasTogether` was set within the decay window).

### Minor / non-blocking
- **Dead branches:** the `: '0deg 78deg 2.8m'` restore default is unreachable (reaching the not-together branch requires `wasTogether===true`, which always set `previousOrbit`). `kind` in the pose-effect deps never changes. Harmless.
- **`interpolationDecay = 0`** for reduced motion is belt-and-suspenders with `jumpCameraToGoal` — fine, keep both.
- **Timeout recovery:** a model that times out (45s→`failed`) then later fires `load` flips back to `loaded`. Benign, arguably nice, but worth knowing.

**Bottom line:** ship-blocking risk is #1 — it directly contradicts "no reset through front from ANY position" and is invisible to single-turn testing. #2 degrades replay fidelity under fast toggling. Both have local, low-risk fixes confined to the pose effect.
