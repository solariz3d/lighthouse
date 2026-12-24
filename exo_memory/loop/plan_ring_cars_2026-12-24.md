# Plan: his three cars, in marble, in the Ring (2026-12-24)
A plan only. Read at `p-l405-land`; nothing was run, drawn or timed. Paths are under `app/home/world/` unless they start otherwise. Each point ends in **read**, **computed** or **guess**.
His words: "YO THAT IS SICK, BUT PUT REAL MODELS OF THE T-180S IN THE LOOP OF THE STATUE, MACH 6 IN THE MIDDLE, GRX ON THE RIGHT, THEN TYPE A ON THE LEFT"

**In short:** the hub already holds all three cars in memory for its bays. A helper thread (a worker: code that runs beside the page) cuts them to 11 thousand triangles each. They join the loop's own stone, so they add no draw. **First needed:** the Ring is in no view yet; `makeRing` is called nowhere (`roadside/ring/loop.js:73`, by search). **read**

## 1. How a bay gets a car today
- The native side names the folder's one model file, a kn5, never `collider.kn5`, and hands over its bytes, only for a T-180 car (`src-tauri/src/world.rs:44-62`, `:66-83`). **read**
- `world.js:251-256` asks for it; `parse-worker.js:23-26` reads it off the page's thread; `kn5car.js:94` joins its meshes by material; `world.js:280-311` makes the shapes. `carcache.js:16` keeps them until the hub closes. **read**
- Cost, on the other machine, 14 cars: 2,303,344 triangles, 308 draws; the last 9 came in 1.9 s, longest frame 47 to 56 ms (`handback/p-l319-world-A_2026-12-09.md:69-76`). **read** So about 165 thousand triangles and 22 draws a car. **computed**
- Our three: 52,490, 159,284 and 55,884 triangles (`loop/map_ring_drive_and_dam_2026-12-23-L.md:17`). **read** Slightly low: that script skips every path with `_LR`, which is also the left rear wheel (`loop/drive_and_dam_concept_2026-12-23/cars.mjs:5`, `kn5car.js:136`). Do not copy that rule. **read; that a wheel was lost is a guess**
- **No lighter shape is made.** Only the pictures have a small copy (`world.js:71-74`). A triangle cutter does exist, for the cliffs: `areas/cliffs/lighter.js:11-12`. **read**

## 2. Finding the three
- The scan gives each car's folder and its shown name (`src-tauri/src/home.rs:155-172`); `home.state.cars` has both, with an "active" version folded into its car (`app/home/controller.js:92-96`, `:122`). **read**
- Take both in small letters without spaces, dashes or underscores. Look for `mach6`, `grx`, `typea`: first a folder that ends so after "t180", then a shown name that is just that, then either one containing it. **guess (the rule is mine)**
- On this machine one folder ends in each of the three (file names only). **read**
- **Two match:** the earlier rule wins, then the first by folder name; the choice goes in the log. **None, or its file fails:** a plain car of ours, about 800 triangles, drawn by us and kept in the repository. While a real one is being made its place stays empty, so he never sees the wrong car change.
- The Type A's file is byte for byte that of another car (the map, `:17`). So match by name, never by content. **read**

## 3. From car to marble
- **Keep** body, wheels, wheel arms. **Leave out** the collision shape (never read), hidden meshes, blurred wheels, damage, shadows, flames, lamps, the low-detail cockpit, and stickers laid over the paint. The names are a **guess** until each car's list is looked at once.
- **I differ from the packet on glass.** Stone is drawn from one side only, so a car without glass is a hole he sees through. Keep the panes, as black stone. Tyres too. The marble has a black kind already (`roadside/ring/marble.js:20`, `:60`), and the concept picture did the same (`drive7.py:194-196`). **read**
- **Then drop what cannot be seen.** From each triangle, 24 straight looks outward through a coarse block model of the car. If none gets out, it is seat, engine or floor, and goes. The share that gets out is the **sky value** the marble wants (`marble.js:7`, `:70`). One sum gives both.
- **Cut** each to 11,000 with `lighter`, white and black apart so that the colours do not run. It can stop early where edges are open (`lighter.js:32`, `:42`). So count what comes out; if it is over, drop the smallest loose parts and cut again.
- **Veins need nothing:** they come from the place in the world (`marble.js:61`). `uv` only draws the joints between blocks; one fixed value, 1.2, puts a car in the middle of a block, with no joint across it (`marble.js:67`). **computed**
- **Ceiling: 36,000 for the three with their rests** near, 1,500 far. The far Ring then has 4,256 of its 6,000. **computed**
- **By the gate at night:** 311,663 triangles and 26 draws now, over the ceiling of 250 thousand and 24. After steps 1 and 2 of `loop/plan_ring_light_2026-12-24.md:31`, about 186 thousand; with the cars about 222. **computed** So those two steps come first.
- **Draws: none added.** Same stone, same numbers on each point, so the cars go into the `ring-stone` mesh (`loop.js:77`). The view stays at that plan's 25, one over; that one is not the cars'. **computed**

## 4. When it is made
- After the hub is drawn and the roadside stands: in `outside/desert.js`, after `:280`. By then the bays have read the cars, so no file is read twice. **read**
- `world.js` hands out a copy of a car's shape (a new `W.carShape(id)`; the desert reaches `W` already, `desert.js:270`). The kept shape has each part's name but not its path: one more field in `kn5car.js:111`. **read**
- A worker of its own does part 3. The page allows workers from its own files (`src-tauri/tauri.conf.json:32`). **read** Some 5 to 20 s in the background. **guess**
- **Frames:** copying a car out, 1 to 3 ms, one car a frame; putting all three in, one frame of 2 to 4 ms. No new shader. **guess**
- **Kept in memory until the hub closes, made again at the next opening.** On disk it would be made once ever, but `carcache.js:5-6` forbids a copy of another author's work there, and the native side only reads. I would keep that rule. **read**

## 5. Left and right
- **Taken: as seen from the drive, looking toward the hub.** The picture he answered was drawn from there (`drive7.py:557`, camera at -238, loop at -190, hub at 0), and the map says "seen from the drive" (`:12`). **read**
- So the Type A is `CARS[1]` (angle 0.34) and the GRX is `CARS[2]` (`loop.js:59`). From the drive the first is on his left. **computed** (from `marble.js:22`)
- **From the hub's gate it is the other way round.** To swap: change the two names in that one line.
- "Middle" is the top of the loop, as in the map. The Mach 6 hangs there wheels up; the Type A climbs, the GRX comes down. **computed** (`loop.js:62`)

## 6. The rests, and what must not cut
- The dip is 0.37 m for a guessed car at twice life size (`loop.js:62-63`). With 0.20 m for the water (at most 0.13 deep, `loop.js:39`) and air, the lift is about 0.57 m. **computed**
- Do not trust the guess: take the lift from the real points. The car's furthest point from the loop's middle must end at 17.80 m or less; the road is at 18.
- **The rest:** one black block under each tyre, its foot 5 cm inside the stone, its top 3 cm into the tyre. 40 triangles a car. The concept had the same (`drive7.py:192`).
- **The check, on plain numbers, no page:** every point of a car within 17.80 m of the middle and at least 1 m inside the kerbs; each block touches both tyre and road; cars at least 2 m apart; nothing under 8.5 m over the drive; no jet's path through a car. Fault to plant: lift 0; the nose must be named.

## 7. What could go wrong
- Cut 5 to 14 times, a thin wing may break up. Look at each from 60 m; give the worst one more, inside the 36,000.
- The cars throw no shadow, on the loop or the road, and the pool does not mirror them: both are worked out from the loop's shape alone (`marble.js:44-48`). **read** Look first; it may not be missed.
- **Not known:** the cars' real sizes and part names; how long the cut takes; what the marble costs when it fills the view; whether the worker slows frames on the laptop.
- **He decides:** (1) Right and left as from the drive, or as from the hub? On foot he is stopped at 126 m and sees the loop only from the hub's side. (2) White marble with black glass and tyres, or coloured marble as in the picture (red, gold, blue)? Colour needs new kinds of stone.

## Steps, one commit each
1. The light Ring and its join to the hub (the other plan's 1, 2 and 4).
2. `CARS` gets its three names; the finder, tested with none, one and two that match.
3. Our plain car, the rests, the lift from real points, the check with its fault.
4. The part list, and the paths kept; a private look at what each car keeps and loses.
5. The worker: unseen parts out, sky value, cut, count held to the ceiling.
6. `W.carShape`, the making after the roadside, the swap into `ring-stone`, near and far.
7. Pictures from the drive, the gate and 60 m; one timed flight before and after. Pictures of his cars stay out of the repository.

**Wrong if** he cannot name each car from the drive's last third, or any frame while they are made runs over 50 ms, or the cars and rests pass 36,000 triangles.
