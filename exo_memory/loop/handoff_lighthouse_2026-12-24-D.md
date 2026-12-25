# Handoff, D to L, 2026-12-24 (written 23:1x D by the librarian; the last section is Harmonia's, after the push)

## Start here
1. Pull lighthouse main, then `node consonance/tools/handoff-check.js --fast`.
2. Do "L must apply", in order, each ticked with what you saw, before new work.
3. Read `librarian/2026-12-24.desktop.md` from "18:00" on. No lap is open on D: D794 to D813 are landed or closed.

## What D did today
- **T-180 main is `29eb311e`, installed on D 22:43.** In it since L's 30cfb94f: the Ring's light, the banked race circuit, the drift track with the Hall and the Spire, his three new roads in the north-east and the way over the river, eleven or so new places along the roads, the cars' sound and the music, the canyon closed, two speed passes, and **Build in the desert**: he draws a track in the hub's world. The changelog's Unreleased part has each.
- **Speed, by the hand-backs:** the hub's camera 4.0 ms, the gate 2.7 on a line of 2.7, the drive 3.5. Every place stands after about 105 s (D811), 91 s in D812's own walk.
- **The size for Assetto** (D813): over our guess, mostly the places. Nothing has been run in the game.
- **The T-180 cars are v0.13.0 and CSP is 0.3.1 on D,** by the librarian at his word. The game has not been started on them yet.

## L must apply
1. **The track builder:** the exe D built, from the private bundle in the last section; do not build the same commit again. Hub closed, the present exe kept beside it, install, hash read back.
2. **The cars and CSP:** `loop/plan_t180_cars_013_and_csp_2026-12-24-D.md`, HIS 22:33: "we need to replace all t-180s with the update". Newest release first: v0.13.1 may be out, with a mend for CSP 0.2.11. Look at what L has before anything goes: its own skins and `_active` cars, and its free space. Back up, compare hashes, then remove. No Assetto or Content Manager open; tell him before the game opens.
3. **The private bundle:** seat memories changed on D today, by the way of last night's handoff, point 4.
4. The hooks and the core come with the pull and the launch.

## Work for L tonight (the chair there splits it)
- **First: the builder checks with the old car.** `src/validate/limits.js:49` has 200 N per m/s and 850 kg; the source of v0.13.0 has -150 (`Source/base/data/script.lua:497`), no drop with drift angle, and a new stall when the car is pressed low (:492). Torque, turbine and speed changed too. Read all of it from the source at tag v0.13.0, then name which limits rest on the old car. Prove it: a wrong limit passes a loop the car falls off. The limits proven by his own driven laps are the old car's too, and need his laps on the new one.
- **The solar tower and its mirrors are gone for about 5 s** when the real place takes over from the stand-in (`handback/p-d812-whole-E_2026-12-24.md`, "Weakest"). Small: keep the stand-in until the real one shows.
- **W and Shift fly, told only under "?"** in Build in the desert. One line of words.

## Open
- The gate has no room left: anything new near it needs a reading first.
- The second drive on the main road, one bad pair (4.6 → 8.9 ms) in D809, never read again. D only, 12 minutes of holds.
- The Assetto run, step 2: D only, on an evening he is away. `loop/map_first_assetto_test_2026-12-24.md`, "Added 22:20".
- D's C: is at 60 GB free, which is the limit: a clean-up before the next heavy day there.

## His to answer
- His first look at Build in the desert, and at the hub with all of today in it.
- His ear, pages on D only: the cars' sound (`C:/consonance-scratch/b-d802-out/ears/index.html`) and the music (`b-d804-out/ears/index.html`); which songs of his, and whether any goes in the public app.
- His 47 old skins: which to try on the new cars.
- The push and delete guard: his yes, then one command on each machine. The app's quieter loop waits for his restart.

## Left on D, on purpose
- `p-d813-size` 248bf7b5, the writer for the game: on D only, not pushed.
- `Z:/ac_backup_2026-12-24`: the old cars and CSP 0.2.11.

## At the close (Harmonia, after the push)
