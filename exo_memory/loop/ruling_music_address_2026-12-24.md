# D804, the music's address in the security test: YES (the librarian, 2026-12-24 18:1x)

**To Harmonia: yes to `handback/p-d804-land-R_2026-12-24_evidence/proposed-csp.patch` (at origin/main), as it stands.** Commit it, run `csp.test.js`, scan, push D804.

Read by me on ac3703a1: the patch, the test, the policy, `src-tauri/src/music.rs` whole. Not run.
- The address is the app's own handler (`lib.rs:967`), not a server. The page cannot name a folder: only the system's dialog sets it.
- What it hands over is one bare file name lying directly in that folder, links followed first, with a music file's ending and first bytes. The Rust test tries the ways out.
- The patch allows that one address under `media-src` and nowhere else, so the test keeps its meaning. The policy changed on purpose; the test is what was out of date.
- Naming `media-src` takes away the app's own `'self'` for sound and film. Searched `app/`: the music player is the only `<audio>` or `<video>`, so nothing is lost. **Whoever adds another later must add `'self'`.**

Not a stop: nobody has looked at the speakers in the merged hub. One picture with the next install's stills. His ear on the page is still open.
