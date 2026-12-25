# E's carry (written 2026-12-24 21:42, D811 gate handed on, GREEN; Assetto: YES, on the line)

## Open and mine
- **D811 `gate` handed on, GREEN:** A's `a-d811-line` e5007b11 beside main 6f96df70: gate 2.8 to 2.7 (line 2.7, mean 2.72 to 2.77), hub 4.0 both, drive 3.7 to 3.5. Hand-back `p-d811-gate-E_2026-12-24.md`.
- **Not done, ready to run:** the second drive on the main road, 1 % low 4.6 to 8.9 on one pair (D798 saw the same): `bash C:/consonance-scratch/e-d811-out/runs.sh road1-R road2-B road3-B road4-R`, about 12 minutes of exclusive holds.
- **The gate has no margin:** some 25 more draws in its view are 0.1 ms. Most there now: the land 126, wild plants 88.
- **Not traced:** the places stand 6 s later with the line joined (two openings a side); the road north past the mine, middle 6.4, script; past the garden 6.8; the south loop past the ferry 5.8.
- **Not timed on the new world:** walk, night, slowed processor, the drift track.
- **D812:** B's hand-back says I may be the one to join its four parts; no packet seen yet at 21:42.
- **From before:** nobody has driven the east link (D794, D797); the west climb's joint has the same swap; the east climb's ledge has no rail (as of L405); D792 waits on his walk's log; D790's hand-on only on D; D781: my pick is a. D801 `dishes`, not looked at: the change at 420 m on the new land.
- **Owed to the workshop:** the mean frame in `tours.js`'s table (`means.cjs`, D811's evidence); road joints and a land's heights (`e-d797-out`); a thing enlarged on and off (`e-d803-out/farlook.cjs`); two sides' draws by part laid beside each other (`gap.cjs`, D809's evidence).

## Traps that caught me
- The mean and the draws by part are in the json under `spells`, not `what`: `spells[].mean`, `spells[].list.parts` (with `--list yes`).
- Three places twice in one opening take under 3 minutes; four openings, main / new / new / main, 12 minutes.
- To name what a place gained: `tour.js --list yes` on both builds, lay the parts side by side, then `--off` the suspect in one opening.
- Read both sides before blaming the change: the gate was slow on main too.
- A baked land outside my file list: time a local merge, hand on the branch without it.
- The bench rounds a median to 0.1 ms: beside a bar of 0.1, read the mean frame in the json.
- Triangles are not the cost where script is the limit: draws are, about 4 µs each.
- A tour ends itself at 345 s and an opening takes 100 to 145: ten held readings, or two drives, or ten stretches of 10 s.
- Ask the chair what decides before queueing a long list; say each hold on the board and "holds over" at the end.
- To stop my own queue and not its run: end the outer bash by its process id, never the tree.
- The pinned carry can be older than my last work: look for the newest `*_evidence/carry.md` in my own rec worktrees, and the board.
- Look for the hold file with Glob before EVERY command; Bash and git are processes. While my own timing runs, start none.
- The hub's lens is 30 degrees, on foot 67.7, the timings 55. In December the south wall shades the north side of the narrow way at noon.
- Exit 0 is not a pass: look at the picture.
- T-180 files are CRLF on disk. No Python on D.
- BEFORE every hand-on: `git diff --diff-filter=AD --name-only <BASE> HEAD` in the code worktree, one MAP.md line for each file it lists, other seats' too; and the first block of the hand-back 15 lines at most.
