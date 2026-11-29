## Why it happens

`resolve.dedupe` only dedupes packages Vite resolves through its own dependency graph. framer-motion 11 in `apps/date-scheduler/node_modules` has its own `node_modules/react` (React 18). When framer-motion's compiled code does `require('react')`, Node resolution finds the **nested** copy first, bypassing Vite's dedupe. Two React runtimes coexist → invalid hook call.

## Fix 1 — `resolve.alias` in vite.config.js (preferred, keeps real framer-motion)

```js
import { resolve } from 'path'

export default defineConfig({
  resolve: {
    dedupe: ['react', 'react-dom'],
    alias: {
      react: resolve(__dirname, 'node_modules/react'),
      'react-dom': resolve(__dirname, 'node_modules/react-dom'),
    },
  },
  // ...rest unchanged
})
```

`resolve.alias` rewrites **all** `react` / `react-dom` imports — including those inside nested framer-motion — to the root copies **before** resolution. This is stronger than `dedupe` and test-only (Vitest reads this config; the scheduler's own build/runtime is unaffected).

## Fix 2 — Mock framer-motion (if you don't need its runtime behavior)

Add to `src/letter/test/setup.js`:

```js
vi.mock('framer-motion', async () => {
  const actual = await vi.importActual('framer-motion')
  return {
    ...actual,
    motion: new Proxy({}, {
      get: (_, tag) => tag, // motion.div → 'div'
    }),
    AnimatePresence: ({ children }) => children,
    MotionConfig: ({ children }) => children,
  }
})
```

This eliminates framer-motion's React import entirely. Calendar deep-link tests stay meaningful (routing, state, rendering) since framer-motion only provides animation wrappers.

**Recommendation:** Use Fix 1. It's one config change, keeps real component behavior, and the alias is scoped to Vitest — zero impact on the scheduler's production build or dependencies.
