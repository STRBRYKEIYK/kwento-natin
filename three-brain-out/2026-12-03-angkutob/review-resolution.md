# Review resolution

- Added a release read-back check and require the active ruleset to equal the newly created one before reporting success.
- Retained the wrapped PATCH body. The reviewer suggested an unwrapped body; the official API explicitly requires `{ release, updateMask }`: https://firebase.google.com/docs/reference/rules/rest/v1/projects.releases/patch . The original format was correct. The publisher independently refuses to store private data unless unauthenticated document reads are denied.
- Added cancellation to the unlock and content requests when another action starts or the route unmounts.
- Added session-expiry clearing, a retry action for failed logout, and a generic browser title in both states.
- Verified 320/360/390/430/1440px browser layouts, complete runtime letters, protected screenshot paths, focus restoration, and failed-logout retry.

No source story text, private images, access code, authentication cookie, or cloud credentials are stored in this review directory.
