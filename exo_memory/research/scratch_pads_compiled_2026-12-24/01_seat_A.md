# Seat A's scratch of 2026-12-24, compiled

By a reader, read-only. Nothing was run, nothing in the scratch was changed.
Folders: `a-l405-out` (stones), `a-l405-cars-out` (the Ring's cars), `a-l405-mirror-out` (the mirror's far cut),
`a-l405-town-out` (LAST GAS), `a-l405-paddock-out` (pits, stand, paddock), and the look tree `a-l405-paddock-look`.

READ = I opened the script. LISTED = name and head line only.

## The short of it

- 56 script files (the five saved pages left out). 26 of them are shell wrappers, 4 are copies of one guard.
- Written most often: the shell wrapper that checks the machine, queues a job or commits (26, of which 10 commit or merge),
  the check of shapes without a browser (6), the find-once swap file (6), the look at a place from named eyes (5).
- Every browser script here already stands on the workshop's shared opener (`benches/lib/hubworld.js`).
  The seat did not reinvent the opening. It reinvented everything round it: the eyes, the wait, the hours, the guard, the pairing.
- The picture bench (`world/map-stills`) was used by none of the five picture scripts. Two of them borrow its stand-in cars.

## Table

| purpose | scripts | times written | takes / gives | existing bench and the gap | worth a bench? | what would be lost |
|---|---|---|---|---|---|---|
| **1. Look at one place from named eyes, by day and night, in one opening** | `a-l405-cars-out/shots.cjs` (READ, 69 lines, 9 KB) · `a-l405-mirror-out/look.cjs` (READ, 54 lines) · `a-l405-town-out/shoot.mjs` (READ, 20 lines) · `a-l405-paddock-out/shoot.mjs` (READ, 35 lines) · `a-l405-out/sheet.cjs` (READ in part, 13 KB) | 5 by this seat. Each says in its head which one it was copied from (B's `ring.cjs` → cars → mirror; the librarian's stops `shoot.mjs` → town → paddock) | a checkout, a list of eyes (where it stands, what it looks at, lens in mm), lights → pictures named eye_light, the page's faults, and what the view weighs (draws, triangles) | `world/map-stills`: partly. It has fixed cameras from `places.json` only. It cannot take: an eye given on the command line; an eye in a place's OWN frame (x along the straight, z the pit side) turned to the world by the checkout's own `plan.js`; a lens in mm; an eye lifted to stand 1.2 m over the land under it; several lights in ONE opening (exposure put back between); a wait for something other than the areas (the Ring's cars reaching `done`); real installed cars; a window of 2560 x 1440 or his own window's size; a count of draws with a thing shown and hidden | a setting on `map-stills` (several settings: see below) | the three sets of eyes (the Ring's 17 views incl. the concept's five cameras; LAST GAS's seven; the pits' eleven) with their one-line reasons; `june` = 21 June 06:00, the hour with the sun 16 degrees up on the drive's side, found by a scan; the lens formula (24 mm sensor height 20.25); the weigh-by-hiding read |
| **2. Is the change seen? Off against on, with a control, pixel by pixel** | `a-l405-mirror-out/look.cjs` + `diff.cjs` (READ, 35 lines) + `edits.cjs` (READ head) + `apply.cjs` (READ, 12 lines) | 1 set, run twice (`look.log`, `look2.log`) | a change as exact pieces (id, from, to), each found once → pictures with the change off, on, and the file as it was; per eye: pixels differing by more than 2 of 255, the most, the mean, the box, and which cells of the frame | `map-stills` `same`: partly. It compares two CHECKOUTS. It cannot serve a change that is not on disk yet, nor flip a switch inside one opening, nor say WHERE in the frame the pixels differ by cell. `frame-times` `beside` serves a change, but only its own two kinds (green, cars) | yes (bench 2 below) | "what was photographed is what is committed": the same pieces are served to the browser and later written to disk, line endings kept, refused unless each is found exactly once. The control pair (base against off) that proves the new file with the switch off equals the old file. A PNG reader with no dependency |
| **3. Two pictures side by side, or a strip of each at full size** | `a-l405-cars-out/pairs.ps1` (READ, 33 lines) · the `ffmpeg` line in `a-l405-mirror-out/look2.sh` (READ) · crops in `a-l405-town-out/crop/` and `a-l405-cars-out/pairs/crop_*` (made by hand, no script kept) | 3 ways | two pictures → one, left and right at one height; or one strip of each, stacked | `map-stills` `against`: partly. It pairs a pass with an earlier pass of its OWN cameras. It cannot pair a picture from outside (a concept render) with the built one from the same camera, nor cut a strip at full size | a setting on `map-stills` | the pairing table (which concept picture goes with which built view and hour); the strip rows 660 to 900 where a far deck's mirror shows |
| **4. Do the shapes load and are they sound, with no browser** | `a-l405-town-out/load.mjs` (READ, 20 lines) · `a-l405-paddock-out/check.mjs` (READ, 22 lines) · `a-l405-paddock-out/load.mjs` (READ, 10 lines) · `a-l405-cars-out/check_plain.mjs` (READ, 39 lines) · `a-l405-cars-out/cut_check.mjs` (READ, 26 lines) · `a-l405-out/verify.js` (READ, 12 lines) | 6 | a module of a place (or a made car, or finished `.glb` files) → triangles in all and by surface, surface names the dresser does not know, corners that are not numbers, the box, lamps, feet, built in how many ms with how many rests; for a closed skin: open edges, faces turned against their normals, volume of each joined piece | none | yes (bench 1 below) | the list of faults worth asking of any shape; loading an app module as a module "whatever the nearest package.json says" (a `data:` import); a tiny software renderer that paints faces turned away red and writes a PNG by hand (`check_plain.mjs`); `lays.json` worked out again from the mesh and held against the file to a tenth of a millimetre (`verify.js`) |
| **5. Frame lengths while one named thing comes in** | `a-l405-cars-out/frames.cjs` (READ, 59 lines) | 1, run 3 times (three `frames_*.json`) | a checkout, a state to wait for → every frame from the hub being drawn until that state and 2 s more; the longest with when it fell, between which steps, the hub's own word for it, and (with `names`) the file and function | `world/frame-times`: partly. Its head says it: the bench stops at the last area and knows nothing of the Ring's cars. It cannot follow to a state named by the caller, nor run a CONTROL (the thing switched to its plain form by one served line) | a setting on `frame-times` (`until`, `control`) | the control: hand the Ring an empty list so plain cars stand at once, and a long frame that stays is not the cars'. Catching the hub's own record of long frames as it is written. The mouse moved every 5 s so the idle cameras do not start. The car choice held still so the opener does not change car |
| **6. The land's height under a place, as numbers** | `a-l405-paddock-out/ground.mjs` (READ, 10 lines) | 1 | any tree's land file, a place's spot and heading → a grid of heights in the place's own frame | none yet; it belongs to the librarian's `world/land-from-above` (heights as numbers) | a setting on `land-from-above`: the grid laid in a place's frame, not the world's; any tree's land, not main's | that it reads the land file gzipped or not; `--` printed where a point is off the map |
| **7. What an installed car is made of** | `a-l405-cars-out/list.cjs` (READ in part, 3.5 KB) | 1 | the three installed cars (read only) → triangles by material and by top part, size, wheels, odd parts by word | none | no, one-off (it fed the part rules once) | the word list for parts to leave out (blur, damage, shadow, flame, lod, driver, …) |
| **8. Candidates set out in the real world to choose from** | `a-l405-out/sheet.cjs` (READ in part) · `a-l405-out/own/look.py` (READ head, 3.6 KB, Blender) | 2 (one in the hub, one in Blender) | candidate shapes (eight rocks) → one picture: each lying three ways in a row, a 1.8 m figure beside it, today's as the last cell | `map-stills`: not at all (it has no way to put a thing down that the checkout does not have) | yes (bench 3 below) | finding level sand by search (rings of 20 m, every 5 degrees), clearing the desert's own things from the strip, the sun kept behind one shoulder (55 degrees), the figure for scale, the cell of "today" for comparison |
| **9. A change written as find-once swaps, run from a file** | `a-l405-out/edit.js`, `edit3.js`, `edit4.js` (READ), `edit2.js` (LISTED) · `a-l405-out/own/p.js` (READ) · `a-l405-mirror-out/edits.cjs` + `apply.cjs` (READ) | 6 | pairs of text (from, to), each refused unless found exactly once → the file changed | none; `test-proof/break-code` has the same row shape (name, file, from, to, nth) but for planting faults, and takes each out again | part of bench 2 below (the pieces file) | nothing but the rule itself: found once or nothing is written |
| **10. Fetching stone scans** | `a-l405-out/api/p02…p06.html` (LISTED, saved pages) with `api/*.json` and `dl/` | — | — | — | no, one-off | the names of the five scans |

Outputs seen in the folders, by kind: pictures (cars about 40 png/jpg in `pics/` and `pairs/`; mirror 13 png; town 18 jpg + 3 crops; paddock 27 jpg in `look1`..`look3`; stones 10 png stills + a sheet of 10 jpg), logs (about 25), `test*.txt` (12), `cut_real*.txt` (4), `frames_*.json` (3), `commit*.msg` (21), `.glb`/`.gltf`/`.bin` downloads (stones), `og.check.mjs` and `town_more.check.mjs` and `check.mjs` in town (copies of app files made only so `node --check` reads them as modules).

Re-use inside a folder: `shots.cjs` ran at least seven times (logs first to seventh); town's `shoot.mjs` twice; the paddock's three times; the mirror's look twice; the stones' build three times. So the look script is run many times once written. It is the writing, five times, that was wasted.

## What this seat's scripts would need from the librarian's four

- **`world/map-stills`, wider:** `eyes` (name: where, look-at, lens mm) given by file or word; `frame` (the world, or a place's own frame by its name in the checkout's plan); `lift` (keep the eye this high over the land); several lights in one opening; `wait-for` (an expression in the page that must come true, with a cap, and pictures named `nocars_` style when it did not); `cars-from` (installed cars, as `frame-times` has); `window` (2560 x 1440, his window's size); `format` png; `weigh` (draws and triangles, and a named thing's share by hiding it); `pair-with` (a folder of outside pictures and a table of names); `strip` (rows to cut at full size); `overlay` + `lift-place` (see "the look tree" under Wrappers).
- **`world/land-from-above`:** heights as numbers in a place's own frame; the land of any tree.
- **`world/drawing-to-lines`, `world/land-to-ride`:** nothing from this seat.

## Proposed benches from this seat

1. **`world/shapes-sound`** — one purpose: is what a module builds sound, before any browser opens.
   Settings from the real variations: `module` and `export` (a place's `near`/`far`, a list's `make`/`more`, a made car); `known` (where the dresser's surface names are read from); `closed` yes/no (open edges, faces against normals, volume by piece); `glb` (finished files, with a `lays` file to work out again); `budget` (triangles, lamps of 12); `picture` (the red-for-turned-away sketch).
   First real use: the pits, stand and paddock, file by file (`check.mjs pits|stand|paddock`).
2. **`world/change-as-served`** — one purpose: see a change in the hub before it is on disk, prove it is seen and that nothing else moved, then write exactly that.
   Settings: `pieces` (id, file, from, to; found once); `switch` (an expression that turns it off and on in one opening); `eyes`; `control` (base against off); `threshold` (2 of 255); `cells`; `write` (apply the pieces to the checkout, line endings kept).
   First real use: the mirror's far cut, four eyes, off / on / base.
   Honest note: this could instead be `pieces` and `switch` as settings on `map-stills` `same`. It is its own bench only if the room wants "served, not written" as a habit.
3. **`world/candidates-row`** — one purpose: set candidate shapes down in the real world, in its light and skin, in a row with a figure for scale, beside what is there today.
   Settings: `shapes` (files and ids), `ways` (how many ways each lies), `ground` (level sand found by search, or a spot), `light`, `figure`, `today` (the thing it would replace).
   First real use: the eight loose stones.
4. **`room/guarded-run`** — one purpose: run a job only when the machine is free, and say plainly why not. See Wrappers.
   Settings: `needs` (browser, card, blender, none), `watch`, `alone` (takes the timing hold), `then` (tests, pictures, commit by named paths with a message file), `tag` for the logs.
   First real use: every `look.sh` and numbered `.sh` of this night.
5. **`world/frame-times`: no new bench**, two settings: `until` (a state named by the caller) and `control` (one served line that swaps the thing for its plain form).

## Wrappers

All READ unless marked.

- **`guard.cjs`** ×4 (cars, mirror, town, paddock; each a copy of the one before, the first a copy of seat B's). First line of every browser run. Refuses (exit 7) while his app, his game or the hub preview is open; waits while the graphics card is at 80 C or over, until under 70; with `--watch` looks every 15 s and ends the run if one opens. It also sets where the browser driver lives on this machine: a path under a user's home, hard-coded. **That path is the one thing on this machine that every copy carries and no bench should.**
- **`go.sh`, `own/go.sh`, `run_all.sh`** (stones). The same checks as shell lines: his programs, the card's heat, the hold file, a `timing` lock. Then the stone build and Blender through the room's `heavy-run` tool. Three writings of one check in one folder.
- **`shots.sh`, `frames.sh`, `frames2.sh` (LISTED)** (cars). One line each: go to the worktree so the lock is that worktree's, start the script through `heavy-run` at low priority with a line of what it is. `frames.sh` adds `alone`.
- **`first.sh` (LISTED), `second.sh`, `third.sh`, `fourth.sh` (LISTED), `fifth.sh`, `sixth.sh` (LISTED)** (cars). One queued job each: the node checks, the Ring's test file into `test_<tag>.txt`, the pictures, and the commit by named paths only if the tests are green. Each is the last one with a step added.
- **`look.sh`, `look2.sh`** (mirror), **`look.sh`** (town), **`look.sh`** (paddock). Head and status of the tree, does the changed file parse, guard, the look, list the pictures.
  The paddock's also builds **the look tree**: another seat's land, this seat's place copied in, and the place lifted (y 5 → 7.6) so it stands clear of land not cut for it yet. That is the trick for looking at a place before its ground exists.
- **`commit.sh`** (cars, mirror LISTED, town LISTED), **`commit2.sh`** (town), **`merge.sh`** (cars), **`commit_rec.sh`** ×5 (one in every folder; cars and stones READ, the rest LISTED). On the right branch, no merge under way, tests green, then commit by named paths with a message file, then say what is left changed and which files fall outside the seat's allowed paths. `commit_rec.sh` puts the hand-back and the map line on the record branch (the map line added only if it is not there), counts placeholders left in the hand-back, then carries one pinned file on main. No push in any.
- A trick used in four of them: an app file is copied to `*.check.mjs` so `node --check` reads it as a module.

**Would one shared tool replace them all?** Yes, two would.
`guarded-run` (bench 4) replaces the four guards, the three stones wrappers and every `look.sh`: one check of his programs, the card, the hold and the driver's place, then the job.
A second, `commit-by-paths` (branch, no merge under way, tests named, paths named, message file, what is left), replaces the ten commit and merge scripts and the numbered ones. The room's `heavy-run` already does the queueing; what is missing is the check before it and the commit after it.

## Not read

- `a-l405-out/edit2.js`; `a-l405-out/api/*.html` and `*.json` (saved pages and listings); the `.glb`, `.gltf`, `.bin` downloads.
- `a-l405-cars-out/first.sh`, `fourth.sh`, `sixth.sh`, `frames2.sh`; all `commit*.msg`; all logs and `test_*.txt` (their names and count only).
- `a-l405-mirror-out/look.sh`, `commit.sh`, `commit_rec.sh`, `og.check.mjs` (a copy of an app file); `edits.cjs` past its first twelve lines.
- `a-l405-town-out/commit.sh`, `commit_rec.sh`, `guard.cjs`, `town_more.check.mjs`, and `check.mjs` past its head (both are copies of app files for the parse check, not tools).
- `a-l405-paddock-out/guard.cjs`, `commit_rec.sh`.
- `a-l405-paddock-look`: its six untracked files under `areas/circuit_pits/` are the place's own source, copied in by `look.sh`. They are the work, not scratch tools. Not opened.
- `a-l405-out/sheet.cjs` past line 40, `own/look.py` past line 30, `list.cjs` past line 30.
- No picture was opened.
- Lines of code are counted as lines in the file; many lines here are 200 to 400 characters, so the bytes say more than the lines.
