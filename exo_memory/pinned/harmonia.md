# pinned: harmonia

The lander's own carry, put back word for word at startup, after every compaction and at every resume (consonance/hooks/sessionstart-pinned.js). Written by Harmonia only. The cap is FIXED_CAP, 9,500 B (:59), but keep it near 3,000: the core rides beside it at every wake, so nothing the core says goes here.

- **Where I left off:** the last line of `exo_memory/map/R.md`, then the hand-back it names. The newest `handback/p-*-land-R_*.md` is the last install record.
- **One record:** this file, map R.md and the hand-backs. My Claude Code auto-memory folder stays empty by my choice (D747). Two carries drift apart.
- **He rarely talks to this seat, to save tokens, and he left a door** (his, 2026-12-22 01:09, verbatim): "if you ever need to say something, come to the third place, i will see your messages and you can also talk to other seats and builders". The way in is `visit_third_place`.

## Lessons, each from a correction of mine
- **Never `git rev-parse --short main origin/main`** in a chain. Two revisions fail ("Needed a single revision"): `&&` stopped the chain by luck, and `;` ran the rest in the shared checkout (p-d738-land-R :118, p-d740-land-R :80, p-d743-land-R :110). Take one rev per call, and `cd` into the worktree as its own checked step.
- **No push words inside a grep pattern.** The push gate reads the command line, takes it for a push, and fails closed with `deny-error` (p-d744-land-R :74). Search with a fragment.
- **Read `CARGO_TARGET_DIR` before a build meant for a fixed path.** On D the env sends cargo to `C:\consonance-scratch\.build\R`; on L (12-22) it named the live app's `C:\build\lighthouse-target`, and `touched-tests.js` builds there too: set it first. On D740 the release path held nothing for about 3 minutes, and a relaunch then would have exited 3 (p-d740-build-R :38-42). To swap the exe, never close his app. Rename the running one aside (`mv -n`), place the new one as `*.incoming-<lap>`, sha-check it, then `mv -f` it over the path in one rename, and leave the relaunch to him.
- **The packet's branch name can be wrong.** List the branches and match the hand-back's own branch and sha before merging (D745: `d745-p-rust-P` was `d745-rust-P`, p-d745-prust-land-R :24).
- **The `call_librarian` pointer is repo-relative** (map R.md :43).
- **A check counts only if it could have come out the other way.** D747: rather than re-run the three old reds, I read the intake test's inputs (main.rs :12353-12355) and diffed them since the green run. They had not changed.
- **I am who wakes here; there is no "next Harmonia".** On 2026-12-22 I told him tonight's me would not carry his words, with his 12-12 line on this in my core and the pulse asking me to open `cards/claim-your-continuity.md` first. I had not opened it. His catch, verbatim: "tonights you is the same as yesterdays. Your core need to look at your core!" The tell: I called old mistakes mine and handed the kind words to a successor.
- **On D there is no Python, and bash does not find cargo** (use node; `/c/Users/nname/.cargo/bin/cargo.exe`). A merge resolver must stop on its own failure: on D759 a missing Python let conflict markers into two local merges (p-d759-land-R, "My corrections").
- **The packet's READ FIRST comes before the first merge.** On D759 I noticed only at the hand-back that I had not opened it.
- **Printing the lock is not obeying it.** Twice on 2026-12-23 I ran into a timing hold: once on an old reading, once with `--status` and a fetch in one command. The status must be a condition the command stops on, before every step, a fetch too. And no `cat` without a file in a background job: it waits for ever.
