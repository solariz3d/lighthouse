# The small hitches: three readings of the code, whole (pane P's helpers, L, 2026-12-24 01:16 to 01:18)

Code at T-180 70e0964, read only, nothing run. Saved as they came, by the chair. Every time in ms that is not marked measured is a guess of the reader's.

---
# Reading: Work sent to the card or built for it

These are candidates from reading only, and none is proven. "Worked out" means arithmetic from the code. Every time estimate in ms is my inference. Paths are under `C:/Users/zackn/Downloads/t180-track-builder/app/home/world/`.

**1. Land shadow map recomputed and re-sent** (`outside/landdraw.js:28`, with `:24`, `:29`)
- **When:** every 10 s with the sun clock (`hub/sun.js:158` to `outside/desert.js:238`), and when the dam or solar tower comes in (`areas/dam/index.js:165`, `areas/solartower/index.js:39`). It runs from `scene.onBeforeRender` (`desert.js:279`), so it is inside `render`.
- **Size (worked out):** the grid is 1281² = 1.64 M points. It first computes 220 lines a frame (about 282 k points). It then converts 420,000 points a frame in **exactly four consecutive frames**, and the fourth also re-sends the whole 6.6 MB texture. A sun jump over 2 degrees does it all in one frame (`:25-26`).
- **Fit:** matches "four in a row" and "inside render". It does not fit "first lap only" except through the area casts and cold code. The map says the 10 s sun step was ruled out at a coarser bar, with a longest of 10 to 23 ms.
- **Proof:** long entries with `why: render`, in runs of four, at `at` values repeating every 10 s or just after an area loads. The log's `sun` event marks the start, not these later frames. Or time `step()` with `performance.now()`.
- **Not it:** that timing is under 3 ms, or the long frames don't line up.

**2. Areas coming in while he walks** (`areas/index.js:104`, compile at `outside/desert.js:264`)
- **When:** ten places load one after another after the hub is first drawn. Each is built, its buffers and pictures sent, and its shaders compiled.
- **Also:** kit shadow slices of up to 400 k triangles or 40 draws a frame (`kit/index.js:84-85`, `kit/shadow.js:37`). Plant instance lists are re-sent when ground is cleared (`desert.js:271-274`).
- **Why over 5 ms:** the compile yields only between items (`vendor/three/PATCHES.md`, patch 3), so one big buffer upload or shader build runs whole. I did not work out area sizes.
- **Fit:** the best fit for "first lap only". Most of it is outside `render`, so it would read "the page, between frames". The first draw of a newly added area, and candidate 1's casts, are inside.
- **Proof:** long entries carry `places: "loading"`. `shaders` there also counts off-frame compiles, so it does not alone show a late build.
- **Not it:** long frames with no `places` field.

**3. Near plants gathered again** (`hub/garden_wild.js:117-125`, triggered at `:114` and `:126`)
- **When:** each time the eye has moved 12 m, from a mesh's `onBeforeRender`, so inside `render`.
- **What:** a script loop over 15 x 15 squares for each near shape, then every near list and shade list re-sent whole, with no update ranges.
- **Size:** 128 B a plant (64 matrix, 16 seat, 48 plant data), plus 48 B per shade. Capacity is the fullest place, so roughly 1 to 3 MB (inferred, not counted). The file's comment at `:40-41` records 50 to 80 ms frames from a variant of this.
- **Fit:** inside `render`, but it recurs every lap.
- **Proof:** `why: render` at `walked` times about 12 m apart. Or time `gather()` and sum the array bytes. I also infer that any second perspective camera drawing that mesh from elsewhere would gather every frame, since only cube cameras are excluded. A call count would show it.
- **Not it:** under 3 ms, or long frames while he stands still.

**4. A near car's new materials drawn for the first time** (`world.js:639` to `:389-392`)
- **When:** he comes within 16 m of a car and its set is ready. The next `render` makes three's per-mesh records and bindings for each mesh. The compile at `:382-383` used temporary meshes, not the car's own.
- **Why over 5 ms:** inferred from there being dozens of meshes. I did not count them.
- **Fit:** inside `render`. It recurs each lap, because `letGo` frees the set (`:396`), though lap 1 may be colder.
- **Proof:** a long entry with `render` high and `put on car N` in `did`. The event's own ms covers only the swap.
- **Not it:** the long frames have no `put on`.

**5. Whole shadow redraws after the sun moves** (`hub/sun.js:144-146`, `:159`; `kit/index.js:85`)
- **When:** the hub's 4096² shadow after 0.1 degrees (about 24 s). A kit place's 2048² shadow, one place a frame, after 0.15 degrees.
- **Fit:** the hub's is in `tick`, the kit's between frames. Neither is in `render` or first-lap only.
- **Proof:** `why: tick` with `sun` in `did`.
- **Not it:** no such entries.

**Ruled out**
- **Near versions of areas:** asked only within 1.35 x swap (`areas/index.js:110`). Every place with a lazy near version looks farther off than that in `areas/plan.js`, seen from the hub.
- **Near-car picture sends:** cut into pieces (`upload.js:105-119`), with a measured longest of 1.4 ms. A decoded png or jpg would still go whole (`upload.js:60`).
- **Render targets resized:** only on a size or screen-ratio change (`world.js:707-708`).
- **Late shaders for what stood at the open:** compiled with culling off (`world.js:666-668`). This does not cover later additions.
- **Farm near plants:** `areas/farms/index.js:113` returns unless the near version is visible.
- **Land detail levels:** the switch distances start at 1500 m, and the index buffers are shared (`outside/landdraw.js:38-40`, `:58`).

---
# Reading: Memory and garbage on the page's own thread

**Result.** I found no line that provably stops the page for over 5 ms from memory. The one big memory churn I found on a walk is the car pictures read as he approaches. It runs on **every** lap, so by itself it does not explain "first lap only". Nothing below was run.

All paths are under `C:/Users/zackn/Downloads/t180-track-builder/app/home/world/`.

### Candidates, strongest first

**1. A full collection set off by dropped picture buffers**
- **Lines:** `world.js:376` reads the full skin outside the cache. `world.js:396` frees it through `:275`, which only disposes and drops references. `world.js:636-639` triggers both within 16 m of a car. `ddstex.js:74` makes the RGBA copy in the worker, and it is transferred to the page.
- **Size (worked out):** a 4096 x 4096 picture is 67.1 MB. With the four per lap that map D792 reports, that is about 270 MB per lap allocated and then dropped, plus smaller pictures.
- **When:** the collection can fall at any later allocation, not at "let go".
- **Over 5 ms:** possibly. The bytes sit outside the JS heap, but they count toward V8's external-memory limit and can force a full mark-compact. The pause length is inferred.
- **Fit:** "between frames" fits. "First lap only" fits only if V8 raises that limit after the first big collection (inferred, weak).
- **Proof:** an Edge trace of two laps with `v8` and `disabled-by-default-v8.gc`. Look for a major GC or external-memory-pressure slice over 5 ms inside a long wait.
- **Not it:** no major GC inside the long waits, or lap 2 has as many as lap 1 with no long waits.

**2. The hand-over of the file to the page**
- **Line:** `world.js:246` (`invoke('world_read')`, returning `tauri::ipc::Response`, `C:/Users/zackn/Downloads/t180-track-builder/src-tauri/src/world.rs:178`).
- **Size (worked out):** 67.1 MB plus a header per large DDS. The transfer to the worker at `:248` and `:244` is not a copy.
- **When:** as he walks up to a car.
- **Over 5 ms:** possibly. I infer the web view joins the response into one ArrayBuffer on the page's thread. 5 ms would need less than about 13 GB/s.
- **Fit:** "between frames" fits well. "First lap only" does not, because lap 2 reads again.
- **Proof:** in the log, a `long` entry with `why: 'the page, between frames'` and `did` containing `file 67.1 MB`. `file` carries 0 ms (`world.js:247`), so `why` can never name it (`record.js:96`). One timing would settle it: `performance.now()` gaps from a short timer around one `world_read`.
- **Not it:** long waits with no `file` in `did`, or lap 2 entries with `file` that are all short.

**3. The first full collection after the load**
- **Lines:** `world.js:712-747` loads the remaining cars. `world.js:279` and `carcache.js:30` keep every model for the session. `parse-worker.js:30` transfers every buffer under the result. `ddstex.js:64-65` leaves block-compressed mips as views into the whole kn5 buffer, so up to 109 MB stays alive per such car.
- **Size:** not worked out. It depends on his cars' formats and on what the areas build.
- **When:** once, some time after the load, so likely on an early walk.
- **Over 5 ms:** yes, if it is a full compaction of the load's garbage (inferred).
- **Fit:** this is the best fit for "first lap only", and it can fall between frames.
- **Proof:** the same trace, started at opening: one large major GC during lap 1. A cheaper test is to wait 60 s and force a collection on the bench before lap 1. If the unnamed waits vanish, it is this.
- **Not it:** the waits remain after the forced collection, or the major GC ends before he sets off.

**4. PNG or JPG skins: a copy, and decoded pictures never closed**
- **Lines:** `world.js:103` (`new Blob([bytes])` copies the file). `world.js:104` makes an ImageBitmap. No `.close()` exists anywhere under `world/`, and `:275` and `:309` only dispose the texture.
- **Size (worked out):** 67 MB of decoded pixels per 4096 square, held until the collector finds a small wrapper object. The Blob copy is the file's size.
- **When:** only for PNG or JPG pictures. I did not check which his cars use; the code comment at `:70` says the large skins are DDS.
- **Over 5 ms:** not likely from the Blob. The unclosed pictures add to the pressure in candidate 1.
- **Fit:** as candidate 1.
- **Proof:** count `createImageBitmap` calls during a lap (`W.count.decoded` at `:104` also counts other decodes, so it is not enough alone).
- **Not it:** zero calls during a walk.

### Looked at and ruled out as a single cause over 5 ms

- **Walk garbage each frame:** `walker.js:88-91` (filtered arrays per tick), `walk.js:29-36` (closures and arrays per car), `walk.js:72`, `world.js:478`, `world.js:637`. I estimate a few KB per frame (inferred). That causes young collections of about 1 ms. It could decide when a bigger one starts.
- **three's draw list:** render items are reused (`vendor/three/build/three.webgpu.js:9327-9359`) and the lists are emptied in place (`:9298-9303`).
- **three's per-object bookkeeping:** node update maps are made once (`three.webgpu.js:16442-16451`). Bind-group key strings are built only on a rebind (`:9059-9063`).
- **three's refresh records:** a matrix and rotation clone is made once per render object (`vendor/three/build/three.tsl.js:26109-26170`). That is one-time on first sight, under about 1 KB each and about 10 MB over 9,000 (worked out, rough).
- **Mirror:** one small filtered array per draw (`themes/og.js:125`).
- **Areas' tick and desert beat:** a few small objects per frame (`areas/index.js:107-113`, `outside/desert.js:276-280`).
- **Solar farm rows:** they return early unless the eye has moved, and reuse their objects (`areas/solarfarm/rows.js:73-85`).
- **The recorder:** fixed arrays, with a line written only on a state change or every 60 s (`walk/record.js:36-40`, `:126`).
- **Cache growth during a lap:** walk reads bypass the cache (`world.js:376`) and are freed (`:396`). Only E at a car hands one over (`:599`).

I did not read the WebGPU backend's per-draw allocations or `compileAsync`'s. Each walk-up also builds new materials (`world.js:273`, `:381`) and compiles them, and that garbage is uncounted here.

---
# Reading: Pacing, clocks, the window

**Read only; nothing run.** The recorder's figures are in `input-late.log` under `%APPDATA%/com.solariz3d.t180-track-builder`, in lines with `"what":"frames"`. Use lines with `foot:true` and keep `front` true and false apart. Sizes assume walking at 3 m/s (jog 7) and a 2.78 ms step. Paths are under `C:/Users/zackn/Downloads/t180-track-builder/app/home/world/`.

### Candidates, strongest first

**1. Frames alternating between 1, 2 and 3 screen steps**
- **Where:** `loop.js:35`, `walk/clock.js:19-23`. Each frame advances by the gap since the previous stamp. It fires on every frame.
- **Why it can be uneven:** if frame cost is around 2.78 ms or more, frames are held 1 or 2 steps in turn, and the advance drawn does not match the time it is shown. The earlier uncapped figure was 4.3 to 4.7 ms with the camera still (map, line 9), so one step is probably not being made (inferred).
- **Size (worked out):** off by a step: 0.83 cm walking, 1.9 cm jogging, 0.25° turning at 90°/s.
- **Long frame needed:** no.
- **Fit:** "while moving" fits well. Background does not by itself.
- **Proof:** `steps` spread over the first two or three bins, with `median` against `step`. Check `step` first: if it reads about 5.6 on the 360 Hz screen, the hub never made one step and the bins are misleading (`record.js:24`).
- **Not it if:** nearly all frames fall in one bin and `step` is right.

**2. The sun's 10 s step**
- **Where:** `hub/sun.js:158-159`, `outside/desert.js:233-242` and `:279`, `outside/landdraw.js:25-28`.
- **What:** every 10 s one frame re-aims every heliostat, runs every area's `setSun` and the kit's, and starts a land-shadow job. The job then runs in slices over following frames, with up to 420,000 points written per frame and a whole texture marked for resending. About every third step also retakes the building's shadow (`sun.js:37`, `:159`; that part belongs to the graphics helper).
- **Size:** 10 to 23 ms measured earlier (map, line 61), which is 4 to 8 steps, or 3 to 7 cm walking (worked out). The slices' cost is not known.
- **Long frame needed:** yes.
- **Fit:** fits small, repeating hitches, walking or in the background.
- **Proof:** `long` entries with `did:["sun"]` (usually `why:"tick"`), with `at` values 10 s apart.
- **Not it if:** no `long` entry carries `sun` and late time does not repeat at 10 s.

**3. A late frame is followed by a catch-up**
- **Where:** `loop.js:35`.
- **What:** movement follows the browser's stamp, not the time the frame reaches the screen. `record.js:18-19` says that after a stall the next frame is stamped one step later and handed over late. So the picture holds, moves one step's worth, then takes the rest at once (inferred from that comment).
- **Size (worked out):** for a 20 ms stall, a hold, then about 0.8 cm, then about 5 cm.
- **Long frame needed:** yes. This makes any stall from any cause look worse.
- **Proof:** log `performance.now() - t` and the next few `dt` around a planted 20 ms wait, in the app's window.
- **The log cannot show it:** `jumps` compares the eye with the same stamps (`record.js:125, 134-136`) and ignores anything under 5 cm (`:28`). "No eye jump" therefore rules out little.
- **Not it if:** the `dt` right after the stall equals the whole gap.

**4. Mouse look**
- **Where:** `walk/walk.js:65`, `world.js:628`, `world.js:580`.
- **What:** each mouse movement is added raw to yaw. `requestPointerLock()` does not ask for `unadjustedMovement`, so Windows pointer acceleration probably applies (inferred).
- **Size (worked out, at 90°/s):** with a 1000 Hz mouse a frame gets 0.23° or 0.34° instead of 0.25°. At 500 Hz it gets 0.18° or 0.36°. At 125 Hz it gets 0.72° or nothing, two frames in three getting nothing. His mouse's rate is not known.
- **Long frame needed:** no.
- **Fit:** only while turning; not in the background.
- **Proof:** log `movementX` summed per frame for a few seconds of steady turning. The recorder keeps nothing about yaw.
- **Not it if:** the sums are even, or he sees hitches walking straight with the mouse still.

**5. Window not in front, or on the 60 Hz screen (outside the code)**
- **Where:** `world.js:702` draws at full rate whenever the page is visible, focused or not. `tauri.conf.json:11-25` sets nothing for background pacing, and a search of `src-tauri/src` found no browser arguments or focus handling. Any difference would come from Windows or WebView2 (inferred).
- **Size:** unknown. One missed step at 60 Hz is 16.7 ms, or 5 cm walking (worked out).
- **Proof:** compare `front:false` with `front:true` lines for the same `screen`: `steps`, `median`, and `why:"not the page"`.
- **Not it if:** they match.

**A point about his words:** on blur the walk's keys are released (`world.js:623, 642`), and no idle shot starts while on foot (`world.js:477`). So after tabbing out he cannot keep walking. "Stutters while moving" in the background may mean something else moving, such as an idle shot or the turning car when not on foot (inferred). Ask him which.

### Ruled out
- **Fixed step against drawn frame:** `clock.js:20-23` blends the last two ticks by the remainder, so motion is even at 360 or 60 Hz.
- **dt clamps:** `loop.js:20` and `clock.js:9` act only past 100 ms.
- **Waiting before the next frame:** `loop.js:37-38` awaits nothing.
- **Time-based test in the areas' beat:** `desert.js:278` goes by frame count. Its `performance.now()` dt drives only area animation, not the eye.
- **Every 64th frame:** `world.js:693` reads the screen and a flag. The scene walk stops once the sun light is found (`hub/sun.js:140, 155`).
- **Page writes while walking:** `drive/layer.js:169` runs only on `world-walk`, sent on start, stop or a change of the car looked at.
- **Recorder and input log:** the recorder writes off the frame, on a state change or every 60 s (`record.js:81, 126`). `inputlog.js` also defers its writes.
- **Step and crouch easing:** `walk.js:77-78` scales with dt.
