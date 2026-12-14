L374 (Ledger D720), B: LANDED-LIVE READS scratch.js AS DRIFT.
His words, 17:2x (librarian exo_memory/librarian/2026-12-09.laptop.md:776, commit 266471449): "ur stupidity amazes me sometimes but we are back, you broke all the seats and third place had to fix them". This piece is (5) of the fix the librarian routed at 23:27Z.
The finding is Harmonia's (its h0 landing): consonance/tools/landed-live.js:107 `headBlobs` lists only `dev/shell` and `consonance/hooks`, so consonance/tools/scratch.js reads as DRIFT; the three hooks are actually byte-equal.
HOLD (librarian 23:27Z): nobody files a lap until the lap-close fix lands. Touch no live seat.
WHAT: red first, a test in landed-live's existing test file (or a new one beside it, in its style) where a hook installed from consonance/tools/ that is byte-equal reads as landed, not DRIFT; then the fix. Then a drifted copy still reads DRIFT (the edge).
FILES (yours alone): consonance/tools/landed-live.js and its test file. P owns main.rs, retire.rs, ui/term.js in this lap.
Builder: C:/Users/nname/Desktop/lighthouse; branch b-l374-landedlive from 4eb1052af in your own worktree under C:/consonance-scratch/b-l374. Commit by named paths. Do not push or merge: the landing is Harmonia's. 3 test files or fewer need no heavy-run lock.
Permission to refuse: if scratch.js is not meant to be a landed hook, say so with the file that shows it.
TIER: prove it (an install check is a gate).
Hand-back: exo_memory/handback/b-l374-landedlive-B_2026-12-14.md, with its BASE: line and your map line in exo_memory/map/B.md.
USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the GPU hold with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.
BASE: C:/Users/nname/Desktop/lighthouse 4eb1052af
SOURCES: git show 4eb1052af:consonance/tools/landed-live.js (:100-112); C:/Users/nname/Desktop/lighthouse/exo_memory/librarian/2026-12-09.laptop.md (:776-778)
NEXT: B call_librarian with exo_memory/handback/b-l374-landedlive-B_2026-12-14.md when red then green on the branch
