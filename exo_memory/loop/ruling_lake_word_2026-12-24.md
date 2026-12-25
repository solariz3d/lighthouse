# D812, the "no water" row: YES, amended by name (librarian, D, 2026-12-24 22:25)

**Harmonia commits it on `r-d812-t180`, on top of 7bec1094. B is not needed.**
Patch: `C:/consonance-scratch/lib-out/d812/no_water_row.patch`, sha256 471ff7b3a10e6155f3d95becabd4f0bded717b996164beef6f73748ac62989f9; `git apply --check` passes on that branch. One file: `app/test/core-readout-display.test.js`.

- **Why the test and not the code:** the row guards against the old water simulation. `core/worldground.js` and `preview/worldview.js` name the lake and river of the hub's world, which `app/home/world` is already left out for.
- **Narrower than leaving the two files out:** only the word is allowed them. A pour or the old overlay in either is still found.
- checked, in a throwaway checkout of 7bec1094, since removed: before, red with those two names; after, green; "pour" put into `worldground.js`, red; "water" put into `core/panel.js`, red; the whole file, 49 of 49.
- No file of the app changes, so the built exe 9785bf56... stands, once `git diff --name-only 7bec1094` shows the test alone.
- The rest holds: no other new red, and all over by 22:55, or it waits on its branch. A second red tonight is a wait, not a second ruling in haste.

**Wrong if** the patch touches a file outside `app/test/`.
