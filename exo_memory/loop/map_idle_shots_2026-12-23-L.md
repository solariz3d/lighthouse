# Map: many idle shots, in any order (librarian, L, 2026-12-23 02:0x)

**HIS, 01:56:** "id like more than 12 idle shots, perhaps a few more of the environment different intelligent angles show casing the world around the perspective of the hub, but also more sick idle shots of the cars in the show room, will come back to the car you have selected, but can also randomly lock onto other cars in the show room, so each car should have the same subset of vehicle focused idle shots, mixed in with interior shots of many cars and interior architecture, mixed with the exterior shots of the hub focus with environment focused, with the hub as secondary shots, like there should be a ton, and they arent sequentially scripted, can be in any random order."

This replaces his 12-14 00:31 ("pretty sure the whole showroom would be good?"): cars are back in, any car, and the room stays too. Starts after D760 is in main.

## READ FIRST
1. His words above.
2. `research/showroom_idle_cameras_2026-12-13.md`: lenses, heights, pan speed, cut rules. Its car shots (2, 3, 6, 7, 8, 12) were never built.
3. `handback/p-l365-idlecam-B_2026-12-14.md`: what was built and why.
4. T-180 `app/home/world/idleshots.js`, `idlecam.js`, `app/test/world-idlecam.test.js` (15 rules).
5. `loop/plan_world_fast_first_2026-12-23-L.md`, piece 5.

## What is there now (read at ff2bcec)
- 12 shots in one fixed order, 6 to 8 s each, starting after 30 s.
- `'car'` in a shot means the chosen car only (`world.js:340`).
- **Any other car would look soft up close:** only the chosen car and the one either side wear full pictures (`world.js:68`, SHARP = 1); the rest wear 1024 px copies.
- **Any other car would be lit flat:** the car lights reach only the chosen bay (`world.js:318`). Both forms of each car are compiled already (:612).
- Only the chosen car turns, 0.36 rad/s, about 21 degrees a second (`turn.js:22`); the shots go by the bay, not by the car's nose. The others stand still.
- Areas load their close version at 700 to 1,750 m, asked for at 1.35 times that.

## Must do (each can fail)
- M1 Five families: one car; many cars; the building inside; the hub from outside; the world with the hub behind it. At least 10 / 8 / 8 / 8 / 18.
- M2 The car family is written once and works on every car, by the car's own size and nose. Checked for 1 to 24 cars, each bay, the longest and the shortest car.
- M3 Random, with rules held on every pick and not round a loop: never two wides, two closes or two outside shots in a row; each cut turns over 30 degrees or moves two lenses; no shot again until most of the others have shown. A seed makes a run repeatable for the tests: 10,000 picks, no rule broken.
- M4 The selected car comes back: at least one in three car shots. The selection itself never changes.
- M5 **The next shot is picked one ahead and made ready while this one plays:** the car's full pictures and light, the area's close version, the list of what is seen. Not ready in time: another shot is taken. No soft car, no pop, no late frame at a cut. The extra car's full pictures are let go after.
- M6 No camera inside a wall, a tree, a car or the ground, through the whole move (the test has this for the room and the land; the areas' own buildings are new).
- M7 He sees a page with one picture of each shot, by day and at night, before it lands. What he does not like goes.

- M8 **The driveway and the monument get shots of their own** (his, 03:04: "there needs to be new camera shots show casing the driveway and the central monument as well."). Neither is built yet. So in this lap: a shot names the place it needs, and a shot whose place is not in the world is left out of the bag without an error. *A test: a shot naming a place that does not exist is never picked, and the rest still follow every rule.* The shots themselves, at least 6, land with the driveway; the first framings are in `loop/leads_idle_shots_2026-12-23.md`.

## Standard way
A shuffled bag with a memory of the last few, not a plain dice roll, which repeats. Games' photo and attract cameras: no first-hand source for their timing was found on 12-13.

## Order beside the fast plan
Touches `idleshots.js`, `idlecam.js`, their test, and the pieces of `world.js` for M5. So it can go beside the cost sheet (piece 1), and must come before piece 5: the seen-lists are made by a command over every shot and bay, run again when a shot changes.

## Falsifier
"Wrong if: with the names hidden he can tell what comes next, or a car he did not choose looks worse than the one he did."

Shot ideas are in `loop/leads_idle_shots_2026-12-23.md`, never in a packet.
