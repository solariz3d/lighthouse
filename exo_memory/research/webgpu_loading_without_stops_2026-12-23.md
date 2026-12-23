# Loading nine areas behind a running WebGPU scene without stops: why shaders compile again at every launch, what still blocks, and what to try in which order (research helper, D, 2026-12-23)

Nothing was run, built or timed here. I read source, pages and files already on disk.
**READ (url)** = I opened that source or page (long pages through a reader that quotes them). **DISK** = read from files on this machine today. **SUMMARY** = a search result or a title only. **OWN** = my inference.
Chromium lines are from tag 159.0.8154.82 unless marked main; Dawn lines are main, so they may differ a little from what we run. The web view here is 159.0.4402.78 (DISK), Microsoft's own build of 159; its source is not public.
Short: `CR` = https://raw.githubusercontent.com/chromium/chromium/159.0.8154.82 , `DW` = https://raw.githubusercontent.com/google/dawn/main/src/dawn , `3JS` = https://github.com/mrdoob/three.js

## The answer first
1. **Likeliest reason for compiling again: the shaders do not fit.** The browser keeps them in two stores, one on disk and one in the drawing process's memory, 6 MB each. One opening of ours writes about 12 MB or more.
2. **The planned test can fail for the wrong reason.** `--gpu-disk-cache-size-kb` is not handed on to the drawing process, so only the disk store grows. The memory store, the one Dawn asks, stays at 6 MB. This would also explain "it failed at 16 MB too" (`loop/framerate_swarm_2026-12-23/5_smooth_not_just_fast.md`, item 2). **So `loop/packet_d765_step_2026-12-23.md` item 3 should not be dropped on that test alone.**
3. The cache only shortens the work. The stops need their own cure: nothing shown before its pipelines are ready, and big pictures sent in pieces.

## 1. The shader stores

### What is kept
- Two things for each pipeline: the compiled shader of each stage (DXIL, the compiler's output), and D3D12's own finished pipeline blob. READ (DW/native/d3d12/ShaderModuleD3D12.cpp, DW/native/d3d12/RenderPipelineD3D12.cpp).
- If a shader's DXIL is missing, the compiler (DXC) runs again, even if the pipeline blob is still there: the two are asked for separately. OWN, from those files.
- The graphics driver has its own cache, but it sits after DXC. It cannot save a DXC run. OWN.
- `CompileShaderDXC` is a trace event placed on the compile path only, so seeing it means a real miss in the browser's store, not a slow driver. READ (DW/native/d3d/ShaderUtils.cpp:385).

### Where, and how big
- On disk: `<user data folder>/EBWebView/Default/DawnWebGPUCache`. DISK.
- Default limit 6 MB on desktop. READ (CR/gpu/config/gpu_preferences.h:26).
- The disk store and the memory store both take their size from the same function. READ (CR/gpu/ipc/host/gpu_disk_cache.cc; CR/gpu/command_buffer/service/dawn_caching_interface.cc:211).
- When full, the least recently used goes first. READ (main, gpu/command_buffer/service/memory_cache.cc).
- At launch the disk's entries are read and pushed into the memory store; Dawn then asks memory only. READ (gpu_disk_cache.cc, gpu_channel_manager.cc, dawn_caching_interface.cc).

### What our own folders say (DISK, index headers and file dates)
| folder | entries | bytes held | openings counted | big blobs ever written |
|---|---|---|---|---|
| hub preview | 303 | 7.0 MB | 4 | 8,204 |
| track builder | 282 | 6.0 MB | 343 | 9,344 |

- In the hub preview's last burst (13:20:22 to 13:20:37) the blob numbers run from 7,763 to 8,204: **about 441 big blobs in 15 seconds, of which 214 are left.** The survivors average 28 KB, so about 12 MB was written into a 6 MB store. The byte sum is OWN.
- Every big blob left there dates from that one burst. The store turned over completely.
- **This shows the store overflowing in one go. It does not show which shaders missed.**
- When a list is longer than the store and is asked for in the same order each time, "least recently used" can give almost no hits at all, not half. OWN.

### The size switch reaches only half
- The switch is real; its note says it is "for embedded devices". READ (CR/gpu/config/gpu_switches.cc).
- The browser hands a fixed list of switches to the drawing process (`kSwitchNames`). **This one is not in the list.** READ (CR/content/browser/gpu/gpu_process_host.cc:252; also checked at 159.0.8154.113).
- The size is also put into the GPU preferences as `gpu_program_cache_size` (gpu_data_manager_impl_private.cc:1298), but Dawn's memory store does not read that field: it calls the function, which looks at its own process's command line. READ.
- So with the switch: disk large, memory still 6 MB. OWN, from those three. Microsoft's build could differ.
- **A feature that should reach both:** `AggressiveShaderCacheLimits`, off by default, doubles the size. READ (gpu_preferences.cc:56, gpu_finch_features.cc:143). Features are normally passed to child processes (OWN, not traced), so both stores would be 12 MB. That may still be too small with all nine areas.
- **For a test only:** `--in-process-gpu` runs the drawing process as a thread of the browser (READ, CR/content/public/common/content_switches.cc:469), so the size switch should count for both stores. OWN.
- A newer store (`GpuPersistentCache`) is off on Windows, and its code says WebGPU is still to do. READ (gpu_finch_features.cc:476; CR/components/viz/service/gl/gpu_service_impl.cc).

### Other reasons for a miss, and how they fit us
| reason | source | fits us? |
|---|---|---|
| Private mode or an in-memory profile: no disk path | READ (main, content/browser/storage_partition_impl.cc:3598) | No: our folders hold blobs |
| A new profile folder each launch | OWN | No: `opening.js` keeps one folder for both openings (DISK) |
| No isolation key for the page: Dawn's store is switched off | READ (main, webgpu_decoder_impl.cc:1585) | No: blobs are being written |
| Browser updated, or other features, toggles or card: the key holds Dawn's version, adapter, features, toggles and site | READ (DW/native/Device.cpp:397-403) | Once per update, not every launch |
| New driver: D3D12 refuses the old pipeline blob | READ (RenderPipelineD3D12.cpp:490) | Once per driver; DXIL survives |
| Memory pressure shrinks the memory store | READ (main, memory_cache.cc) | Possible while large pictures load; not checked |
| Browser killed before blobs reach the disk | OWN | Possible in a bench; both index files are marked cleanly closed |

- WebView2 as such does not disable the store: ours is in use. DISK.
- Microsoft says production apps should not use browser flags, as they may change at any time. Neither the size switch nor the feature is on its list. READ (https://learn.microsoft.com/en-us/microsoft-edge/webview2/concepts/webview-features-flags).
- Setting browser arguments in Tauri drops the shell's own defaults, so repeat them. READ (https://raw.githubusercontent.com/tauri-apps/tauri/dev/crates/tauri-utils/src/config.rs, line 2483).
- I found no web API for keeping compiled pipelines. One search, not exhaustive.

## 2. What still blocks
- **createRenderPipelineAsync:** the compile runs on a worker of the drawing process. READ (DW/native/CreatePipelineAsyncEvent.cpp). Those tasks are posted at the highest ordinary priority, "user blocking". READ (main, gpu/command_buffer/service/dawn_platform.cc). I saw no limit on their number there, so 16 at once can crowd the threads that draw. OWN.
- **createRenderPipeline (the plain one):** traced on the drawing process's main thread, where it froze the page's frames. One Mac test: 88 and 145 ms for a mipmap pipeline. READ (3JS/issues/35660). That is the size of our shorter stops, but another system.
- **writeTexture:** the page copies all bytes into shared memory inside the call. READ (DW/wire/client/Queue.cpp). Dawn then copies them row by row into an upload buffer. READ (DW/native/Queue.cpp). A 4096 square uncompressed picture is 67 MB, copied twice. OWN.
- **copyExternalImageToTexture:** an `<img>` source can be decoded on the spot; an ImageBitmap made from a Blob is decoded off the main thread. READ (https://toji.dev/webgpu-best-practices/img-textures).
- **Mipmaps:** the usual way is one drawing pass per level (same page). In three the first one per format also builds a pipeline the blocking way; the maintainers closed that as minor. READ (3JS/issues/35660).
- **How others spread it:** Unity gives uploads a time slice per frame, 2 ms by default, through a fixed buffer, and advises raising it only behind a loading screen. READ (https://unity.com/blog/engine-platform/understanding-the-async-upload-pipeline).

## 3. three.js
Ours is 0.187.0 with three patches of our own (DISK, `app/vendor/three/PATCHES.md`). r188 came out 2026-12-21.
- **compileAsync misses things.** Shadow pipelines are not built (3JS/issues/35086, open). A report from today counts 53 pipelines built the blocking way during compileAsync and 84 more at the first draw; a "dry run" of the app's own frame cut its cold start from 17.4 to 3.9 s (3JS/issues/36123, open). READ. Our patch 1, `rehearseAsync`, is the same idea.
- **It skips what is hidden or out of view.** Projection stops at `visible === false` (`three.webgpu.js:22115`) and at culled things (:22075). DISK. So hide a *parent* and pass its visible child to compileAsync, with culling off during the compile. OWN.
- **16 at once** is three's constant (`_maxCompilingPipelines`); its own comment says too many "stall the rendering of new frames". DISK. The change took one scene from 12.8 to 1.5 s. READ (3JS/pull/34816).
- **The slice of work before it yields** is 8 ms, almost three frames at 360 Hz. Ours is already 1.5 ms once the scene is shown. DISK.
- **r188** rewrites compileAsync (3JS/pull/35359) and skips needless pipeline lookups after it (3JS/pull/35944). READ. It should be tried only with our patches carried over. OWN.
- **initTexture** sends the whole picture in that one call (`three.webgpu.js:25726`, :41920). It chooses *when*, not *how much*. DISK. Part-updates of data textures exist as a merged change (3JS/pull/35511). SUMMARY.
- **KTX2 / BC7:** compressed pictures upload faster and take less room, "very little reason not to" for one's own files (toji page above). BC7 is a quarter of the bytes, with mip levels made beforehand, so no mipmap passes. OWN.
- **Bundles, BatchedMesh, InstancedMesh:** covered in the two earlier files. New here: fewer materials also means fewer blobs, which helps the store fit. OWN.

## 4. How games hide the load
- **Unreal:** by default a thing is not drawn until its pipeline is ready; or it wears a plain material meanwhile. Pipelines needed now move to the front. The loading screen stays until the count left is zero. READ (https://dev.epicgames.com/documentation/en-us/unreal-engine/pso-precaching-for-unreal-engine).
- **Godot:** one general shader is ready early while the exact ones compile behind it; and it advises drawing every needed feature once, early, even off screen. READ (https://docs.godotengine.org/en/stable/tutorials/performance/pipeline_compilations.html).
- **Cesium (a globe in the browser):** does not ask for tiles the moving camera will have passed; loads the screen's centre first; waits 0.2 s after the camera stops for the rest; loads a flight's destination during the flight. READ (https://cesium.com/learn/cesiumjs/ref-doc/Cesium3DTileset.html).
- **For us (OWN):** one queue for all nine areas, holding three kinds of job: script slice, upload band, pipeline. Each frame spends only what is left. Order: in view and near, then the next shot, then the rest. While the camera moves, only small jobs start. A cut between shots is the place to swap in a finished area.

## 5. Even motion at 360 Hz with frames of 3 to 5 ms
- A step is 2.8 ms. Frames of 3 to 5 ms miss some steps and make others, so the beat wanders. Every second step (5.6 ms, 180 a second) holds them all with little to spare. OWN.
- Android's pacing library does this: hold one steady step, present nothing early, never let frames pile up. READ (https://developer.android.com/games/sdk/frame-pacing).
- Time measured inside the frame wobbles even at a steady rate; use the time tied to the screen. READ (https://unity.com/blog/engine-platform/fixing-time-deltatime-in-unity-2020-2-for-smoother-gameplay). In a browser that is the callback's own time, used for everything that moves. OWN.
- Variable refresh: large swings in frame time lower how smooth it feels, tested on a 360 Hz G-SYNC screen, 9 people. READ (https://ar5iv.labs.arxiv.org/html/2306.01691). So it softens small misses, not a 0.1 s stop.
- On Windows, variable refresh needs a swap chain allowed to tear. READ (https://learn.microsoft.com/en-us/windows/win32/direct3ddxgi/variable-refresh-rate-displays). A page cannot set that. Whether the web view does was not found, nor any browser advice for 360 Hz.

## 6. What to try, in order (all OWN)
| # | try | it is useless if |
|---|---|---|
| 1 | **Nothing shown before it is ready:** compile under a hidden parent, culling off, shadows and mirror through `rehearseAsync`, then show. Log every plain `createRenderPipeline` with its time. | no plain call falls within the 19 to 23 stops |
| 2 | **Big pictures in bands** of about 1 to 2 MB a frame, or BC7 with ready-made mip levels. | stops are as many and as long with all 4096 pictures swapped for 64 pixel ones |
| 3 | **Prove the store is too small:** the opening twice in one folder, with `--gpu-disk-cache-size-kb=262144 --in-process-gpu`; count `CompileShaderDXC` and `DawnCachingInterface::CacheHit` in the second. | the second opening still runs DXC as often. Then size is not the reason |
| 4 | If 3 holds: `--enable-features=AggressiveShaderCacheLimits` in the web view. | the second opening's DXC count does not fall |
| 5 | If 3 holds: **fewer bytes of shader,** which needs no flag. First the hub materials built twice (leads, section 6). | the bytes written per opening do not fall towards 6 MB |
| 6 | **Two pipelines at once** after the scene is shown, not 16. | the stops do not change with 1 at once |
| 7 | **One queue with a budget,** pausing while the camera moves; height sums in a worker. | the trace shows no page task over 3 ms within the stops |
| 8 | **Hold every second step** while loading. | under 1 % of the frames miss their step without it |
| 9 | three r188 with our patches. | plain pipeline calls and stops are the same |

**Before all of them, one trace of the first minute,** page and drawing process side by side. For each stop: which main thread was busy, and with what. It decides between 1, 2, 6 and 7, and costs one run.
3 and 4 shorten later openings only. A first opening, and the first after each browser update, still compiles everything, so 1 and 2 matter more to somebody new.

## Weakest points
- That the store's size is *the* cause is inferred from Chromium's code and our folders' counters. No run has shown it. Test 3 can sink it.
- The web view is Microsoft's build. Its limits and its list of switches could differ from Chromium's.
- Which thread the 0.1 to 0.38 s stops sit on is not known. The order of 1, 2, 6 and 7 is a guess until the trace.
- Not opened: Chromium's issue tracker, and Epic's article on shader stutter (it refused the reader).
