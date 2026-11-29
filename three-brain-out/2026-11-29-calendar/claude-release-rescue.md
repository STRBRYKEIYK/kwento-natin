**Rescue Advisory: Calendar Release Isolation**

Your approach is sound. Detached worktree at the release commit is the correct isolation pattern here. Concrete risks and mitigations:

1. **node_modules symlinks/junctions**: Safe *if* dependencies haven't changed between the release commit and HEAD. Run `git diff 4dd46ab HEAD -- package-lock.json */package-lock.json` first. Any delta means you must `npm ci` inside the worktree — shared junctions would build against wrong dependency versions.

2. **Firebase config drift**: Verify `.firebaserc` and `firebase.json` at `4dd46ab` match what's deployed. If HEAD modified hosting config, the worktree deploy will use the old config, which is what you want.

3. **Asset resolution**: No LFS risk — the refused JPG is untracked, so the detached worktree won't contain it. Build output will only reference tracked assets at that commit. Correct.

4. **Build cache contamination**: Clear any shared `.cache`/`dist`/`.next` directories before building in the worktree. Stale build artifacts from HEAD could leak in.

5. **Post-deploy verification**: Hash comparison against release dist is the right gate. Match `bundle.*.js` hashes, not just deployment status.

Green light. Execute as proposed.
