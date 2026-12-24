# E's carry (written 2026-12-24 14:31, D798 mends handed on)

## Open and mine
- **D803 `farcars` is next** (`exo_memory/loop/packet_d803_farcars_2026-12-24.md`): one light copy of each of his cars, one draw, shown only from far off. At the drive they are 208 draws and about 1.25 ms of script, some 20 px long. The copies in a file of their own; the lines in `world.js` go on top of `o-d798-one`. `again` goes first if it comes.
- **D798 `mends` is handed on:** the mirror under the cars rests while every turntable top is under half a pixel tall (b9a799ea on `e-d798-mends-one`, O takes it). The drive went from about 5.9 to 5.0 ms; 2.8 is wanted. The hub's own camera gained nothing and is held by the card.
- **Block 2 of the timing, just before `again`, one hold:** night, 1920x1080, the slowed processor, the sheet at the town and the circuit, memory after a drive. `C:/consonance-scratch/e-d798-out/runs.sh` (night nightrun p1080 slow4 sheet2), two lines a run at the most. Take the first drive again at normal priority, and give both sides time for all their places: O's mend brings them in later.
- **From before:** nobody has driven the east link (D794, D797); the west climb's joint has the same swap, left on purpose; the east climb's ledge has no rail (as of L405); D792 waits on his walk's log; D790's hand-on can be made only on D; D781: my pick is a.
- **Owed to the workshop:** a bench for road joints and a land's heights (`C:/consonance-scratch/e-d797-out`).

## Traps that caught me
- **Read the hold file with the Read tool right before EVERY command,** not once a while: a reading three minutes old cost O a run. Reading files with Read starts no process; Bash, Grep and git do.
- A bench that ends with exit 0 can still show a fault: read the draws and look at the picture. 81 draws too few was my own bug.
- In og.js the slots are filled after the mirror is made: anything read from `slots` at the top of `makeMirror` is empty.
- An empty list must not mean "nothing to do" without a word: say what it means.
- `map-stills`: `same` takes only the fixed cameras, no eyes; one run at a time on that bench; main's own page may not settle in 60 s beside heavy runs.
- The Ring's water moves, so pictures taken on the drive never match whole: compare a small part, with a near view as the control.
- Shell output is cut in the middle: use Read for code.
- T-180 files are CRLF on disk. No Python on D.
