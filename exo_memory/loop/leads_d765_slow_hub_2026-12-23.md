# Leads: why the hub runs badly (from the librarian's readers; code read at 200fe70f9, nothing timed; D, 2026-12-23)
Every line is a lead with the check that would sink it. SEEN = in the code; GUESS = the reader's estimate.

## 1. Changing cars (reader back 13:46)
1. **All of a car's full pictures go up in one unbroken piece of the page's time** (`world.js:310`, called at `:320`). SEEN. A 4096 square one is 67 MB; 7 to 15 ms each is a GUESS. Falls just after the glide. Fix: bands over several frames, then swap. *Sunk if* the time round `:320` is under 3 ms on a first visit (page side only).
2. **The first draw in the new materials is not made ready for the scene** (`world.js:312-314` skips it on purpose); the lit/unlit change does it again mid-glide (`og.js:291, :343, :350`). SEEN; size a GUESS. Fix: keep the materials, change only their pictures. *Sunk if* the first render after `:323` and after `setLit` is ordinary.
3. Delivery of about 280 ms a picture, off the page's thread, may still leave clean-up on it. GUESS. *Sunk if* a trace shows no long task when `world_read` answers (`:241`).
4. The car's mirror image goes out until it is compiled (`og.js:150-154`), in 1.5 ms slices (`world.js:634`) of a 2.8 ms frame. SEEN.
- **Full pictures never go back to small: SEEN. But the card probably does not fill:** about 1.3 GB for each large picture a car carries, over 14 cars (2.7 GB at two, 5.3 at four; assumed sizes). So this is a weaker lead than the chair and I took it for. `W.stats().texMB` after a full round says.
- None of this explains dropped frames while only looking round.

## 2. What a real car adds to every frame (reader back 13:46)
Each car: one draw a material, drawn once in the scene and once in the mirror (half size). No sun shadow, no capture. Skipped when out of view.
1. **Whole shape at every distance, twice.** SEEN: `lodIn`, `lodOut`, `isRenderable` read and thrown away (`kn5car.js:72`, `:99`). GUESS: a file that holds several distance versions has them all drawn on top of each other. *Sunk if* hiding the unchosen cars barely moves the card's time. Count triangles by those three fields first.
2. **Screen reflections are traced on car paint, and the bench's box has no clearcoat, so it never pays for it** (`world.js:114`, `og.js:361`). SEEN. The same place as the black patch. *Sunk if* clearcoat 1 on the boxes changes nothing.
3. **The mirror draws every car in its view** (`og.js:150`). SEEN. *Sunk if* the mirror's pass is no shorter without the unchosen cars.
4. Every unlit car mesh has its values refreshed on every draw in both passes (`world.js:210`, `three.tsl.js:26946`). SEEN; size a GUESS. Fewer draws is the fix.
5. Pictures stored with one size only get no smaller copies (`world.js:88`), which costs far cars. SEEN.
6. Car matrices are worked out each frame (`world.js:683` freezes only the hub's own). SEEN, small.
- **A light version must keep** `userData.assembly`, `aWheel` on every mesh, `userData.parts` with its index runs, `userData.mat`, child order, bounds. The Showroom moves no wheels or turbines (Reflection Point does), so the safest is a separate light shape for the Showroom only. Cabins show through the glass: drop them only when small on screen.
- **Best first test:** real cars, turning, unchosen cars shown and then hidden, the page's time and the card's time apart.

## 3. The installed app against our bench (reader back 13:46)
Our bench draws as many pixels as the app, so size is not it.
1. **The sun moves in the app and stands still in the bench.** SEEN: every 10 s the app sets the sun again (`hub/sun.js:157-159`), which starts a land-shadow job of up to 420,000 points a frame in script and a picture upload (`outside/landdraw.js:25-28`); the building's shadow about every 24 s, with a read back from the card. The bench pins the clock to 21 December noon (`frame-times/bench.json:17`, `lib/hubworld.js:145`). **It fits a hitch every 10 s that no run of ours could show.** *Sunk if* a live clock over 60 s has the same longest frames as a pinned one. Fix: begin the job only when the sun has moved enough.
2. **Blurred panels over the moving picture** on Drive (`app/home/drive/drive.css:26-27`, blur 10 px behind an 86 % solid fill). SEEN; size a GUESS. The bench has no interface at all. *Sunk if* switching the rule off changes nothing.
3. **His 360 Hz:** no cap, and nothing in the app limits how many frames wait (`loop.js:22-28`). 4.2 ms cannot make 2.8, so he would see 180 or 120 with an uneven beat. GUESS. *Sunk if* the app's own frame gaps are even.
4. The app passes no browser flags, the bench does (`lib/hubworld.js:36`). If the app fell back to WebGL 2 it would be slow everywhere. GUESS. **Cheapest check of all: log `W.backend` and the card's name in the app.**
- The page's script alone is about 4.0 ms at the hub in E's rounds: no slack before anything else happens.
- Not found: polling, watchers, a second canvas, hidden windows.
- **First check:** in the app, 60 s of frame gaps with backend, card, size, and the blur on then off. It needs a window on his screen, so it is asked of him first.

## 4. Freezes in flight (reader back 13:47)
1. **A near version is made visible before its shaders are ready** (`areas/index.js:88-90`, `ready()` at `:65`; `outside/desert.js:264` turns its culling off too), so the next frame builds all that is unfinished at once, on the page. The path is SEEN by the reader, the freeze a GUESS: hundreds of ms to seconds. Fix: hold it under a hidden parent, compile, then show. *Sunk if* no `createRenderPipeline` runs inside a frame after a near version is asked for. **A queue (piece `near`) helps but does not replace this.**
2. The cave builds in long unbroken pieces (`areas/cave/index.js:44-48`) and its models are parsed whole (`kit/place.js` `readShapes`). SEEN; 50 to 500 ms a GUESS.
3. First minute: each of the nine places parses its models unbroken. SEEN; tens to 200 ms each a GUESS. Same fix.
4. The dam's drifts and tracks are hidden past 900 m while the compile runs, so the first approach builds them in a frame (`areas/dam/index.js:130`, plain `THREE.LOD`). SEEN; once. Fix: the kit's own `Lod`.
5. Plants are gathered again every 12 m, so nearly every frame in fast flight, whole buffers each time (`hub/garden_wild.js:107-118`). SEEN; 2 to 20 ms a GUESS: a stutter.
6. A place's shadow is drawn again whole when the sun has moved 0.15 degrees (`kit/index.js:59`). SEEN; not from flying.
