# Independent review adjudication

- Dev path finding rejected with direct HTTP evidence: vite.config.js sets publicDir:false. /public/models/gantsilyo.glb returns 200 model/gltf-binary with 12,197,948 bytes; /models/gantsilyo.glb in dev returns SPA HTML. Existing DEV prefix is required.
- Decoder timing concern addressed: model src is now absent until the dynamic import configures the local Draco decoder. Retry and loading tests pass.
- Discovery controls follow the design contract. They expose visited state and stay available to reread; the user is never forced to unvisit a memory.
- Mobile min-content clipping was confirmed visually and assigned to Antigravity, which supplied bounded grid sizing, text wrapping and visible viewer controls.
- Browser support fallbacks are minor, not observed release blockers on tested Chromium.
