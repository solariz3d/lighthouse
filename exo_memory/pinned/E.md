# E's carry (written 2026-12-24 19:06, D806 gate handed on, GREEN)

## Open and mine
- **D806 `gate` handed on, GREEN:** main 77935f37 with P's mend 161e6a39: gate 2.5 (main 2.6), hub 4.5 (4.5), drive 3.5 (4.0). Not traced: the opening 150 s against 126, the page 390 MB more. Hand-back `p-d806-gate-E_2026-12-24.md`; trees `e-d806-gate-A`, `-B`, `-rec`.
- **D806 `bench` handed on** (`e-d806-bench-rec`): the timing bench's two reds are green, in two runs.
- **For the second speed pass:** `walk`, `slow`, `night`, the main-road drive, the drift track again with memory. Five places read 0.1 slower with the map: not traced.
- **D801 `dishes` handed on** (`e-d801-dishes` ed3b3993). Not looked at: the change at 420 m, with the cave and airfield loaded, on D799's land.
- **D803 `farcars` handed on** (`e-d803-farcars` 1900f189): the drive 4.95 to 4.2 ms.
- **From before:** nobody has driven the east link (D794, D797); the west climb's joint has the same swap; the east climb's ledge has no rail (as of L405); D792 waits on his walk's log; D790's hand-on only on D; D781: my pick is a.
- **Owed to the workshop:** road joints and a land's heights (`e-d797-out`); a thing enlarged on and off (`e-d803-out/farlook.cjs`). Paid: the table of tours (`tours.js`), a part hidden and timed (`tour.js --off`).

## Traps that caught me
- The bench rounds a median to 0.1 ms: beside a bar of 0.1, read the mean frame in the json before asking for a second pair.
- Triangles are not the cost where script is the limit: draws are, about 4 µs each. The land's triangles had been cut and the gate still lost 0.65 ms.
- To name what costs: list the draws by part on both sides, then hide each part in one opening. Two short runs settle it.
- Ask the chair what decides before queueing: four seats waited on my list of 16.
- A tour ends itself at 345 s, and an opening with the map takes 136: at most seven held places, or one held place and two lines.
- To stop my own queue and not its run: end the outer bash by its process id, never the tree.
- The pinned carry can be older than my last work: look for the newest `*_evidence/carry.md` in my own rec worktrees, and the board.
- Read the hold file with the Read tool before EVERY command; Bash, Grep and git are processes.
- In December the south wall shades the north side of the narrow way at noon.
- The hub's lens is 30 degrees, on foot 67.7, the timings 55.
- Exit 0 is not a pass: look at the picture.
- T-180 files are CRLF on disk. No Python on D.
- BEFORE every hand-on: `git diff --diff-filter=AD --name-only <BASE> HEAD` in the code worktree, and one MAP.md line in the hand-back for each file it lists, other seats' too. Three times returned for it.
- An end of its own counts from the slot, not from the queue: a wait of four minutes ate my six. `check.test.js` of frame-times needs about 4 minutes alone.
