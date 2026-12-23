# Packet D764, node shelffix: pane O: the same file gets the same answer wherever it is shelved from

LAP: D764 same lap — shelffix: a car's files are refused from inside its own folder too
TIER: prove it (uploads) — seen at once: no; cheap to undo: no
SPLIT: O fixes; then B tries its four cases again; then Harmonia lands. No piece for A, C, E or P: it is one function and its caller.

## His words
- 12-23 10:27 (`librarian/2026-12-23.desktop.md:16`): "no no, its for the scratch pad work bench METHOD, L should have made the plan, how it works, we store the workbenches that specialize and can be reused, then also put them on the repo for L to access"
- 12-23 04:14, on an earlier lap: "what is taking so long btw, over relying on tests again there is no way?" So: one check that can fail for each point, once. No run without an end of its own at 6 minutes.

## What must come out (each a test, red on 3509784e8 first)
- **F1.** Refused, nothing sent, nothing on the shelf: a skin folder shelved from inside a car; a car's `data` folder; one `tyres.ini` alone inside a car; the same three for a track. The refusal says why.
- **F2.** A file or folder NAME that holds an email address is refused.
- **F3.** The usual loose car files are refused by name wherever they stand: `.lut`, `.rto`, `tyres.ini`, `engine.ini`, `drivetrain.ini`, `suspensions.ini`, `aero.ini`. First check that none of our own benches' files has such a name; if one has, say which and stop at that name.
- **F4.** What is allowed today still is: `hub-pass`, taken from its file on the shelf, passes the look again. No new upload.

**Wrong if:** the same file is refused from one folder and sent from another.

## What we checked, 12-23
B shelved made-up car folders from inside `content/cars/<car>/`: three of three were SENT to its stand-in; the control from above was refused. At 3509784e8 `whyNot` (`consonance/benches/lib/shelf.js:165`) judges the path from the shelved folder down; `shelve` (:200) judges the path above it, `inside` (:209), by the private names only (:211).

## READ FIRST (paths under `exo_memory/` unless they start with `consonance/`; the first three are in the main checkout)
1. `handback/p-d764-tryread-B_2026-12-23.md`: "BLOCKING", and "Not blocking" 1 and 4.
2. `loop/map_d764_shelf_fix_2026-12-23.md`.
3. `loop/map_bench_shelf_2026-12-23-D.md`, "Must do", the fifth.
4. `consonance/benches/lib/shelf.js`, "what may not go up" and "shelving".
The hand-back names which of these you opened.

## Yours
`consonance/benches/lib/shelf.js` and `consonance/benches/lib/shelf.test.js`, nothing else. `bench.js` has moved on main since (A's search); do not touch it and do not merge main: Harmonia merges.

**Not in this fix:** B's 2 (a failed upload leaves a file on the shelf), 3 (a cut-short list is never swept), 5 (addresses known by five endings).

## How to work
- Your same worktree, `C:/consonance-scratch/o-d764-shelf`, branch `o-d764-shelf`, on top of 3509784e8. Commit by named path, with your line in `exo_memory/map/O.md`.
- Tests use made-up files and the stand-in GitHub. Upload nothing. The file on Z: is read only.
- The repository is public: no lap ids, room paths, words of his, email or real car names in code or tests; a made-up address uses example.com. Push nothing, install nothing. `~/.consonance.json` is read, not changed.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d764-shelffix-O_2026-12-23.md`, first line `VERDICT: GREEN`, HOLD or RED; then `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; then F1 to F4, each with what it did before and after, and what is weakest. At most 3000 bytes.

BASE: C:/consonance-scratch/o-d764-shelf 3509784e8
SOURCES: exo_memory/loop/map_d764_shelf_fix_2026-12-23.md; exo_memory/handback/p-d764-tryread-B_2026-12-23.md; consonance/benches/lib/shelf.js
NEXT: O hand_on exo_memory/handback/p-d764-shelffix-O_2026-12-23.md when F1 to F4 are shown; the app sends B
