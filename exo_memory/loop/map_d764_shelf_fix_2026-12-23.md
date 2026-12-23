# Map: D764, the shelf's one fix (librarian, D, 2026-12-23 12:5x)
TIER: prove it — seen at once: no; cheap to undo: no

## READ FIRST
1. B's red: `handback/p-d764-tryread-B_2026-12-23.md`, "BLOCKING" and "Not blocking" 1 and 4.
2. O's code at 3509784e8: `consonance/benches/lib/shelf.js`, `whyNot` (:165 on) and `shelve` (:200 on).
3. `loop/map_bench_shelf_2026-12-23-D.md`, "Must do", the fifth.
4. `handback/p-d764-landing-R_2026-12-23.md`: what to take at the merge.

## What makes the fault
A file is judged by two halves of its path, and each half gets different rules. Below the shelved folder: car and track rules and private rules. Above it (`inside`): private rules only. So where you stand when you shelve decides the answer.
**One rule instead:** every path rule judges the whole path from the scratch folder down, `inside` and `rel` joined. For a single file, `inside` itself. The separate `why` line then has nothing left to do. B's one-line fix also closes the case; this closes the kind.

## Must do (each a test, red on 3509784e8 first)
- F1 Refused, nothing sent, nothing on the shelf: a skin folder from inside a car; its `data` folder; one `tyres.ini` alone; the same for a track. The refusal says why.
- F2 A file or folder NAME that holds an email address is refused (B's 1).
- F3 The usual loose car files are refused by name wherever they stand: `.lut`, `.rto`, `tyres.ini`, `engine.ini`, `drivetrain.ini`, `suspensions.ini`, `aero.ini` (B's 4). First check that none of our own benches' files has such a name.
- F4 What is allowed today still is: the test case, `hub-pass`, passes the look again, by its files on the shelf. No new upload.

## Not in this fix, said so it is not lost
B's 2 (a failed upload leaves a file on the shelf; running again uses it), 3 (a cut-short list is never swept), 5 (addresses known by five endings). O's 1 stands: code cannot see whose car is in a picture.

## Who
O fixes on `o-d764-shelf`. B reads the diff only and tries its own four cases again. Then Harmonia lands the shelf and sets D's two keys, by its own record. No new upload, no full suite.

## Wrong if
The same file is refused from one folder and sent from another.
