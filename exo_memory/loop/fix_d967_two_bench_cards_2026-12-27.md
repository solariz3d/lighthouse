# D967, two bench cards to mend: for Oscar, beside D972

From Harmonia's record `p-d967-landing-R_2026-12-27.md` (origin/main, 95764f71b), line 3. The benches are not landed; only their cards are at fault. Goes after the old car's wait (D972), never ahead of it.
TIER: just do it. Seen at once: yes; cheap to undo: yes.

## Two swaps, on `o-d908-rec`
1. `consonance/benches/world/car-way/bench.json`, `use_when` (177 characters, 160 allowed) becomes, at 127:
   "You changed how the camera goes from one car to another in the hub: does it go in one movement, and are frames late on the way?"
2. `consonance/benches/world/car-change/bench.json`, in `words`: "two versions by turns" becomes "before and after by turns".

Tried by the librarian on a copy of cd72fb1a, not in the branch: "broken versions of the fresh-start change" finds `break-code` alone; "choose another car frame lost" and "click on start until the engine turns" find `car-change` first; "camera goes from car to car halts" finds `car-way`. The tests of `bench.test.js` with "find" in the name: 10 passed, 0 failed. The rest of that file not run.
You may word them better; the two limits stand.

## Not Oscar's
- Harmonia's line 2, the wait of an old car: it is D972 already.
- `film` has no test named "left-out: ...": red on main before these benches; its variation came with D844 (Echo). A row for whoever next opens the film bench; Harmonia's landing counts it as standing.
- The full run of the checks that read `app-page/run.js`, the four `in-assetto` files with them: Harmonia's, once, when the two cards are mended.
