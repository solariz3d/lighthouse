# L365 packet: the open car park becomes the Showroom: bigger, a drivable ramp, idle cameras, day and night (librarian, L, 2026-12-14 00:3x)

LAP: L365 — the car park Showroom build (plan parts 0-6)

His go, 00:31 and 00:32, verbatim in `loop/plan_showroom_carpark_build_2026-12-13.md`, "Amended on L, 2026-12-14". Read that amendment first; this packet is the order, the plan is the why.

TIER: check it — seen at once: yes (he opens the hub and sees the room, the ramp, the cameras, the sky); cheap to undo: yes (a branch per pane; main moves only at P's landing).

## Amended
TOUCHES: install — seen at once: he opens the hub on L and sees the new Showroom or not; cheap to undo: the exe in place now (sha256 D093FD09…0683) is copied beside it before the install.

## Base
- Builder **`origin/p-l362-carpark-test` f20467359** (the car park on train 45; installed on L tonight, `handback/p-l364-carpark-P_2026-12-14.md`). Each pane works in its own worktree under `C:\consonance-scratch\<pane>-l365\`, on its own branch `<pane>-l365-<word>`.
- Tests: the touched files' own tests only, plus `home-world-pick.test.js` (its :164 row is amended by name when the default world changes). No full suite until P's landing, which runs the JS set.

## Stage 0 — O reads first (short; C and B wait on it, E and A do not)
Answer from the code at f20467359, with path:line, in `handback/p-l365-read-O_2026-12-14.md`:
1. How the car park's ring can grow to about 21.5-22 m alone, without moving the other worlds' cars (`ringlayout.js:14`, `:21` `frameAt`, and every caller of both).
2. Where the hub camera's glide reads the bay positions, so that the glide follows the bigger ring.
3. Where an idle timer can hear every input (mouse, keys, pad, the Drive page) without swallowing it.
4. Where the sun's direction and its bakes are set in the car park (`themes/solar_carpark.js`: the footprint shadow map, the planting map, `bayVis`), and what one bake costs in ms.

## Stage 1 — four panes in parallel
- **C: the port and the bigger room** (plan parts 1 and 1b).
  - The car park becomes the default Showroom. og is kept, unselected.
  - The ring grows. The helix becomes a ramp a car could drive: at most 12% at the centre line, inside radius at least 5.5 m, lane at least 4.6 m, with transitions where it meets each floor. The numbers are in the plan.
  - The green comes further in. Every quality tier is set so it looks good.
  - Done when: 4 stills per tier plus the glide; the ramp's measured grade, radius and lane printed from the geometry; the touched tests green.
- **E: shimmer** (plan part 2, unchanged). Done when: a before/after clip of one glide, and a GPU row inside the budget.
- **A: the load** (plan part 3). State the target first, then trace pick → lift and open → lift, itemised: the bakes, the leaves, the cars.
  - Re-trace on C's bigger room once it lands on C's branch, since the slab and leaf count grow.
  - Done when: a before table, and the cut taken only if something stands out.
- **B: idle cameras** (plan part 5). Use the twelve-shot table in `research/showroom_idle_cameras_2026-12-13.md`, reworked as he chose: the WHOLE showroom.
  - All shots are world-fixed. The six car-relative shots become room shots, and the drivable ramp is the centrepiece.
  - Shot 1 and the last shot frame the chosen car's lit bay.
  - Shots are placed from the room's own measures (`W.solar.info()`), so they follow C's ring. Final framing is set on C's branch.
  - Keep the research's lens, speed, cut and return rules. Any input glides back within about 0.5 s and is not swallowed. The idle time is a setting.
  - Check the far side for gaps before the outward shots ship.
  - Done when: a 60-90 s clip of the loop; the shot table and idle time in one file he can edit; a GPU row on the widest shot.

## Stage 1b — O after its read: day and night (plan part 6)
- The sun comes from the PC's local clock and date. No location is read, and latitude is a fixed constant. The moon's phase comes from the date.
- Night: a night sky, the city outside lit, the bays' own lights as the key light.
- Bake once at open for the current time (no added load), then re-bake in the background every 10-15 min and crossfade. Night needs no sun bake.
- Agree the outward shots' EV with B for night.
- Done when: stills at dawn, noon, dusk and midnight, set by a debug override of the clock; the open time at noon and at midnight against A's before row; no frame over 25 ms across a re-bake.

## Stage 2 — P lands
- One train from C, E, A, B and O, in that order, as ruled by the librarian.
- Build, back up L's exe, install, and read the sha back. Builder main moves only at this landing.

## Hand-backs
- `handback/p-l365-<word>-<pane>_2026-12-14.md`, then ring the librarian.
- Each hand-back names its branch sha and its falsifier.
