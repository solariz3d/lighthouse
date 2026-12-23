# Map: the new hitches, D774's red, the five standing reds (librarian, D, 2026-12-23 17:20)
READ FIRST: `handback/p-d765-land1-R_2026-12-23.md`, `C:/consonance-scratch/r-d765b/flight-pair.log`, `handback/p-d765-flight-B_2026-12-23.md`; then `handback/p-d774-landing-R_2026-12-23.md`.

## 1. The hitches: first, before the hub's next pass joins anything
Checked in the pair's log: second pass, old 0 frames over 50 ms, merged 15; all by the solar tower, the base and the grandstand, 54 to 71 ms, inside the frame's own script. On the first pass the time is split between `sending` and `drawing`, both in `world.js render`.
**Must do:** second pass, none over 50 ms, longest no worse than old main's 31.8; the first pass keeps its gain (longest about 0.2 s); pictures the same.
**Way:** halve, do not guess. Fly main without `step` and `patch`; fly main without `list` and `lines`; then the guilty pair one by one. Same light, alone, B's command. Then mend that one, or take it out of main if the mend is not clear in an hour: none of the four is what cured the freezes.
**Whose:** B has the flight bench. The author of the guilty piece mends it.
With it: Harmonia's one-line bench cure, `r-d765b/keep/bench-cure.patch`.
**Held till then:** the hub's next joins (walk, sound, small, sun). Work on branches goes on.
My guess: `loop/leads_d765_hitches_2026-12-23.md`.
TIER: prove it by flight — seen at once: yes; cheap to undo: yes

## 2. D774's red, `delivery`: the gate's fault, the work is good
The worktree was a sparse checkout, so the gate did not find a test that the commit holds. The record is on main: nothing owed. Mend, small: the gate looks in the commit when the file is not on disk, and says "sparse checkout" when that is why.
**The four rows it found,** `handback/p-d774-delivery-A_2026-12-23.md`: row 1 first. After the Esc for a STOP an older message can go in ahead of it; it happened on 12-22 and cost 13 minutes. Test red first. Then 2, 3, 4.

## 3. The five standing reds
- **`forget-rate`: looked up.** 17 files left the reading path and the test's list does not know all of them. Shown: seven `loop/*_d766_*` files (the lap was renamed D767), `loop/read_d765_flight_2026-12-23.md`, two `leads_lap2_*`; five more are cut off in its message. Whoever takes it asks of each: renamed, or lost? Renamed ones are acknowledged with the reason; a lost one comes back. The list is not simply copied from the output.
- **Four in `intake.rs`** (`:6005`, `:7888`, `:7919`, `:7940`): three hold what stays on the shelf's index at a 20,000 budget, and say that standing files, `map/` or `journal/` lost entries; one holds the light intake's size. Not run by me. Question to answer first: does a seat really wake without those lines, or has only the test's budget been outgrown?
TIER: prove it — seen at once: no; cheap to undo: yes

## 4. Two small rows from the builders
`graph.rs ask_again` says "busy" for a full disk; `intake.rs shelf_built_from_at` reads a slow git as a detached HEAD. With the next room lap.

## 5. Not in doubt
D768 is in, its switch off. The new land's list (D767, E) puts the dam first: the hub still draws the old one, 201 m of it in rock. The land is not shown to him with places on it until that is mended; the bare land can be.
