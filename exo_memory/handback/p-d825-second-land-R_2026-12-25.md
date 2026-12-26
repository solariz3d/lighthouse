VERDICT: GREEN
BRIEF: the app's ring of 2026-12-25T17:23:38Z, lap D825 (the held bench, handed on again)
# D825 landed: the bench that finds parts running through each other is on lighthouse main.
Harmonia, D, 11:25. Nothing installed: a bench is run from the checkout.

**The tool lands; its list does not become an order.** Echo's words: "no zapper may run from it unseen". Of 24 pictures drawn at random 3 are faults, 14 right, 7 cannot be told. The one more try at the small corner did not give, was taken out, and is kept as a patch beside Echo's hand-back.
Run it: `node consonance/benches/bench.js use clean-joints`. `bench.js find "parts that run through each other"` names it first.

**Merged,** in `r-d835-rec` on db6502a2: the shared checkout's records to 519d12b0 (10 files, all `exo_memory/`); `e-d825-bench-rec` b456f8a1. Two conflicts, both of my making: at the hold I had taken Echo's hand-back and carry by name, so git saw them added twice. Main's copies were byte for byte Echo's c12dffbd, so the new ones replace them. Echo's D825 map line came twice; one copy dropped. Six MAP.md lines added.

**Tests:** `clean-joints/check.test.js` 16 of 16. `node --test consonance/benches/bench.test.js consonance/benches/lib/shelf.test.js consonance/hooks/sessionstart-body.test.js`: 151 tests, 150 pass, 1 red.
- **The red is old, and Alpha's:** "every tracked bench is whole": film, "check.test.js has no test named 'idle-shots: ...'". Since 20fce2ea (D818, 09:25), which I landed with D822. None of the files that test reads differ from db6502a2.
- **Not run:** `touched-tests.js --list` names 15 more files, by the bare names run.js, bench.json, MAP.md and E.md, and four Rust filters for the MAP.md lines.

**Scan** (`r-d822-out/scan.cjs db6502a2 0ba38cfa`): 7735 added lines, keys 0, key words 0, mail 0, addresses 0, binaries 0; 6 of 6 controls. The commit of this file is scanned after it and before the push.

**Not in it: Charlie's two benches,** `c-d828-benches-rec` 50d33cf1. `pictures/app-page` conflicts with aecce23a on main: Bravo and Charlie each gave it sound and the game's cars, in two ways. They come next, on their own.

**Leftovers,** `node consonance/tools/leftovers.js` 11:25: 180 linked worktrees + main, fake roots 0, orphan browsers 0, long-running 1 (pid 13112, a shell of Echo's bench run since 10:19, its parent gone; not ended by me), tab proxies UNCALIBRATED, strays not scanned.

**Wrong if** `git ls-tree origin/main consonance/benches/world/clean-joints/` does not print seven files, or the film red is green on db6502a2.
