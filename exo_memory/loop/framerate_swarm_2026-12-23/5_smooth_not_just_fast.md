# 5. Smooth, not just fast (research seat, L, 2026-12-23)

**In short.** The beat is uneven because a frame's work does not fit the screen's steps. Get the script down first (reports 0 and 1). Then hold a steady step, enlarge the browser's shader store, and take three kinds of long frame away.

I ran no browser, build or test. I read code, pages and files already on disk. "Mine" means my inference.
"Chrome" lines are from Chromium's source at 159.0.8154.113, the Chrome on this laptop, unless marked "main". The installed app's web view is 159.0.4402.72, Microsoft's build of the same version.

## 1. The five

### 1. Hold an even step, and judge by it
- **What:** when frames cannot make every refresh, draw on every second one, always. Never let them wander between two and three.
- **Who:** Android's frame pacing library; Unity and Unreal use it there ([docs](https://developer.android.com/games/sdk/frame-pacing)).
- **Measured:** one phone game (Mir 2) went from 40 % slow sessions to 10 % ([its maker's story, on Google's site](https://developer.android.com/stories/games/swappy); no year or phones given). None found for a browser.
- **Have it:** no. `loop.js:21-29` draws on every callback.
- **Our numbers (mine):** at 240 Hz the steps are 4.2 ms, so a frame lasts 8.3, 12.5 or 16.7. Our typical 9.1 just misses 8.3, so most frames fall to 12.5. Report 0's saving would bring 9.1 to about 5 or 6. That fits a steady 120, not 240.
- **On D:** half of 144 is 72, too low. There frames must fit 6.9 ms.
- **Look:** steadier, not faster. **Work:** about half a day in `loop.js`, with its test. Change step rarely, or the change is itself a stutter.
- **First test:** the turn on L in a real window, every callback against every second one. **Wrong if** he cannot tell them apart, or over 1 % of the steady run's frames still miss.
- **Do with it, one clock:** the world moves by the callback's time (`loop.js:25`). Steam and water move by `performance.now()` (`three.webgpu.js:16622`), which wobbles. Unity saw 6.5 to 7.4 ms on a 144 Hz screen where 6.9 was true ([2020](https://unity.com/blog/engine-platform/fixing-time-deltatime-in-unity-2020-2-for-smoother-gameplay)).
- **A small bug beside it:** `outside/desert.js:271` skips its beat if under 4 ms have passed. At 240 Hz a frame is 4.17, so a little wobble drops beats.

### 2. Give the shader store more room
- **What:** Chrome keeps compiled shaders on disk and in memory. Each store holds **6 MB** by default (`gpu/config/gpu_preferences.h:26`; both use `GetDefaultGpuDiskCacheSize`). A switch changes it: `--gpu-disk-cache-size-kb` ([source](https://chromium.googlesource.com/chromium/src/+/refs/tags/159.0.8154.113/gpu/config/gpu_switches.cc)).
- **Our numbers:** the installed app's store on L holds 473 entries, 10.7 MB, about 23 KB each (read from its index file). The hub's opening makes 231 shaders and 129 pipelines, so about 8 MB. With all areas, 679 pipelines: 20 MB or more (mine).
- **Why `compile` is the part lost (mine, from the code):** the disk list is read newest first into memory, and memory throws out what came in first. So the oldest shaders stay (the room capture) and the newest go (`compile`). That is what P saw.
- **Against it:** P ruled out a full store, "it failed at 16 MB too". I found no such switch in P's kept scripts, so I cannot tell what was tried. And 10.7 MB is over 6, so Microsoft's limit may be larger than Chrome's.
- **Gain:** nobody has published one. If right, up to 5 s of the 10.6 s second opening, and part of the areas' 43 s. The first opening does not change.
- **Look:** none. **Work:** one line, `additionalBrowserArgs` in `src-tauri/tauri.conf.json`. Setting it drops the defaults the shell passes, so repeat them: `--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection` ([Tauri](https://v2.tauri.app/reference/config/)).
- **Risk:** Microsoft says production apps should not use switches, since they can change at any time ([docs](https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/webview-features-flags)). This one is not on its list. If it vanished we should be back where we are (mine).
- **First test:** the opening bench twice in one profile folder with `--gpu-disk-cache-size-kb=262144`. **Wrong if** the second opening still compiles about 91 shaders of `compile`. Then repeat in the web view.

### 3. Cut the three long pieces of loading script
- **What:** no piece of loading may outlast the room left in a frame. Slice it, or move it to a worker.
- **Who:** [Chrome's standard advice](https://developer.chrome.com/blog/use-scheduler-yield). I found no measured figure for a 3D page.
- **Have it:** partly. `breathe()` and `pace()` exist (`areas/aqueduct/mesh.js:45`). P named the three that skip them: `solartower/field.js` `strew` (:85), `cliffs/index.js` from `makeShell` to `makeLip` (:57-63), `solarfarm` `makeRows` with `noisePicture`.
- **Our numbers:** the 83 to 96 ms frames, 6 to 9 of them over 50. All are script, by P's trace. Slices of 2 ms should bring them near an ordinary loading frame (mine).
- **Trap:** `scheduler.yield()` alone can carry on before the browser draws (`three.webgpu.js:22324`). Our `breathe` waits for a frame, which is right.
- **Look:** none. **Work:** a day. All three are plain arithmetic, so a worker or a stored file also works.
- **First test:** slice `strew` alone. **Wrong if** its long frame stays.

### 4. Find what makes garbage
- **What:** the browser stops script to clear thrown-away objects. Small clearings are cheap; big ones are not.
- **Measured here** (the librarian's profiles from 05:10 today, `C:/consonance-scratch/lib-frame-profile/`; I summed the runs). At the hub, three stops of **33, 22 and 16 ms** within 0.7 s. Outside and over the map, none over 1.1 ms. The machine was shared and the areas had just loaded, so it may be only the tail of loading.
- **Measured elsewhere:** a three.js site at 160 frames a second had about 44 ms of card work after each big clearing. It was making new buffers every frame. Reusing them cut what it allocated about sixfold ([Chromium's list, 2022](https://groups.google.com/a/chromium.org/g/chromium-dev/c/YhS26cOBbVc)).
- **Gain:** the slowest 1 % of frames, not the typical one. We have no check for it today.
- **Look:** none. **Work:** an hour to find out; the fix depends on what is found.
- **First test:** two minutes of the turn, starting a minute after loading, with Chrome's allocation sampling on. **Wrong if** no stop is over 2 ms. Then drop this.

### 5. Let areas wait for shaders side by side
- **What:** building a shader's text must go one at a time. Waiting for the compiler need not.
- **Who:** Unreal compiles ahead on a pool of 75 % of the processor's threads, and holds a thing back until its shader is ready ([docs](https://dev.epicgames.com/documentation/en-us/unreal-engine/pso-precaching-for-unreal-engine)). Its example of what a miss costs: 5 to 10 ms, once 117.
- **Have it:** half. Pipelines are built off the frame. But `world.js:447-453` keeps one whole call in the queue until its shaders are done, and `areas/index.js:88` builds one area after another.
- **Our numbers:** a shader is in flight for 35 to 40 of the areas' 43 s, yet nuclear's seconds are mostly drawing, with few long waits. So the gain is unsure: perhaps a quarter to a third of the 43 s (mine, weak).
- **Fewer variants helps less than hoped:** in P's saved texts, 127 different pixel shaders become 110 when every number is blanked out. Turning constants into inputs would save about one in eight. Real merging means fewer kinds of material.
- **One shader to look at first:** `hub-roof` alone holds `compile` for 4.4 to 5.2 s. Making it simpler shortens every opening.
- **Look:** none for the queue; a simpler roof shader needs his eyes. **Work:** one to two days, and a patch to our three. **Risk:** more compiling at once can slow the frames being drawn.
- **First test:** start the next area's build while the last one's shaders are still out. **Wrong if** the 43 s falls by under 5, or loading frames get longer.

## What to measure, and the target
- **Our bench cannot see this yet.** It runs without a window (`lib/hubworld.js:34`), and by default without the screen's beat (`bench.json:9`). It shows cost, not what reaches the eye.
- **Animation error** is how far each step of movement is from the time it was shown. Intel's PresentMon measures it (free, MIT licence, a separate program; [columns](https://github.com/GameTechDev/PresentMon/blob/main/README-ConsoleApplication.md)). One card measured 0.13 ms a frame, a stuttering pair 2.31 ([Gamers Nexus, 2025](https://gamersnexus.net/gpus-gn-extras-cpus/problem-gpu-benchmarks-reality-vs-numbers-animation-error-methodology-white)). No agreed limit exists. In a web view, log our own step beside it.
- **"1 % low"** there means the average of the worst 1 %, not the 99th percentile.
- **Proposed target (mine):** 99 % of frames on their step, none over two steps, judged in the worst single second. Chrome's own measure uses [one-second windows](https://web.dev/articles/smoothness) too. To hold a step, p95 of the work should be about 85 % of it: 5.9 ms on D, 7.1 on L.

## 2. Known standards that would do little here
- **Drawing from a worker** (OffscreenCanvas): moves the script, does not shorten it. three has allowed it since [January 2024](https://github.com/mrdoob/three.js/pull/27520), but its only listed worker example is for the older renderer. No measured WebGPU gain found.
- **Overlay planes** (skipping the desktop's compositor): not open to us. Chrome asks for them for WebGPU canvases on Mac and ChromeOS, not Windows (`webgpu_swap_buffer_provider.cc`).
- **`desynchronized`:** does not exist for WebGPU. The [specification](https://github.com/gpuweb/gpuweb/blob/main/spec/index.bs) only has a note for later.
- **An opaque canvas** (`alpha: false`; ours is see-through by default, `world.js:187`): saves blending on the card, which is idle, and Chrome adds a step to clear alpha.
- **Fewer frames in flight:** a matter of input delay. Unity warns that a queue of one drops every slow frame.
- **`--disable-gpu-vsync`, `--disable-frame-rate-limit`:** bench only. In the app they would undo the pacing.

## 3. We already do this
- Movement from the callback's time, with a cap on long steps: `loop.js:25`.
- Pipelines built off the frame, in 1.5 ms slices once the world shows: `world.js:75`.
- The first frame's shaders made ready before it: `world.js:556`.
- Things out of view compiled too: `world.js:553`.
- Car textures sent before they are worn: `world.js:304`. Area pictures are not: P saw them sent when first worn.
- Car files read in a worker: `world.js`, `parse-worker.js`.
- No frames while a mode covers the world: `loop.js:34`.

## 4. Not found
- Whether a WebView2 window drives a variable-rate screen (G-Sync). Treat it as absent until tried on D.
- Any measured frame pacing for WebGPU in Chrome or WebView2.
- Microsoft's own shader store limit.
- Would not load: Epic's shader-stutter post and the original of "The Elusive Frame Timing" (403; I read a copy of that one), and a three worker package's page (503).

## 5. Links opened
All those above, and:
- Chromium: [life of a frame](https://chromium.googlesource.com/chromium/src/+/HEAD/docs/life_of_a_frame.md); [source at 159](https://github.com/chromium/chromium/tree/159.0.8154.113) (`gpu_preferences`, `memory_cache.cc`, `gpu_disk_cache.cc`, `backend_impl.cc`, `eviction.cc`, `scheduler_state_machine.cc`, `vsync_thread_win.cc`); on main, `dawn_caching_interface.cc`, `gl_features.cc`, `dc_layer_overlay.cc`
- Dawn, main: [RenderPipelineD3D12.cpp](https://dawn.googlesource.com/dawn/+/refs/heads/main/src/dawn/native/d3d12/RenderPipelineD3D12.cpp)
- [The Elusive Frame Timing, a copy](https://habr.com/en/post/419043)
- [WebView2 performance advice](https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/performance)
- [NVIDIA on swap chains](https://developer.nvidia.com/blog/advanced-api-performance-swap-chains/), [V8's young-object collector](https://v8.dev/blog/orinoco-parallel-scavenger)
- three.js: [#30560](https://github.com/mrdoob/three.js/issues/30560), [forum 95624](https://discourse.threejs.org/t/the-dawn-of-inadequacy/95624), [forum 93127](https://discourse.threejs.org/t/severe-fps-drops-on-a-240hz-high-refresh-rate-display/93127)
