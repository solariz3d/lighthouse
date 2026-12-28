# RULE: what goes into the hub goes into Assetto, effects and all (librarian, D, 2026-12-27 03:2x)
**HIS, 03:02 (12-27):** "everything we do to the hub, it should auto go into assetto since its the hub being ported, effects and all"

**What he will see when it is right:** a hub build and an Assetto world of the same day, with the same things in both.
This replaces "hub only for now" in `loop/hub_and_assetto_2026-12-26.md`. Its rule that every word says HUB or ASSETTO stays.

## Why it does not happen by itself today, checked in T-180
1. **Two lines of code.** The world is written from a branch that is not on main. Main (ae4959d3) has 152 commits the world's branch (a5c34a42) lacks; that branch has 94 main lacks (`git rev-list --left-right --count`). So a hub mend reaches the world only when someone joins it by hand. **This is the cause.**
2. **The guard sees half.** `test/export_look.test.js` goes red when a file makes a material the exporter does not know (five are red now). It cannot see a change INSIDE a shader: the eight grounds and the ripples went by it.
3. **A world is written only when ordered**, and nothing ties it to a hub build.

What does cross by itself, once 1 is mended: shapes, places, roads and pictures, for the writer reads the hub's own code. What does not cross by itself: a formula in our shaders. **Corrected 12-28:** the game CAN run ours, from the map's script (`research/csp_as_its_makers_2026-12-28/03_drawing_and_sound.md` §1; read, not yet tried); each effect is still carried over once, and after that it follows.

## What is wanted
1. **One line.** The exporter's branch joins T-180's main, and hub and world are both made from main from then on. Tried dry (`git merge-tree`, ae4959d3 with a5c34a42): three files clash, CHANGELOG.md, `hub/roads_yards.js`, `props/cars.js`. The exporter's own tests and the hub's named ones, once. PROVE IT.
   **Alpha's next world is written from that join**, so the drive shows both. If the join is not green within the hour, write a5c34a42 as it stands and join after: his drive does not wait on this.
2. **The guard sees effects.** Every file of the world that draws by a formula of its own has a row: how it crosses, or what stands in for it in the game and what is lost. A formula changed without its row looked at is red at the landing. How it is told (a mark in the file, a hash of its shader text) is the builder's. PROVE IT.
3. **Every hub build brings a world.** Harmonia's build order writes the world from the same commit. This seat puts it in with the game closed, the last one kept whole as the way back. Two worlds on G: at most; older ones on Z:. A whole write was 9 minutes on 12-26 (D907), before the world grew: time it. While he drives nothing over 3 GB runs, so it waits its turn.
4. **The list of today:** every effect in the hub and not in the game, one line each: crosses by a piece, or cannot and what stands in. Begin from D912's "still differs", D896's "left out" and `LEFT` in `src/export/look/table.js`. The ground and ripples are the first piece (`loop/map_ground_into_assetto_2026-12-27.md`).
5. **From now on** a hub piece that draws something new is not done until its Assetto half is made, or has a row in OWED with a name on it.

READ FIRST: `loop/hub_and_assetto_2026-12-26.md`; `research/world_into_assetto_2026-12-23.md`; `C:/consonance-scratch/a-d805-join-rec/exo_memory/handback/p-d912-lacks-P_2026-12-26.md`; `handback/p-d896-writer-P_2026-12-26.md`.
Kept out by nature: songs, the menus, the opening, camera flights. His own cars stay his: never written into files (D942 loads them by a script).
**Wrong if** a hub build goes into his app and a thing he can see in it is missing in the game with nobody having told him.
