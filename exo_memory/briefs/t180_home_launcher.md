# Brief: a home for T-180s (the launcher), his idea, 2026-12-03 (D)

His words, verbatim, in order:
- 13:18: "but wait so whats your plan for like, how it is utilized in content manager, is it a csp addon? Or are we going to incorporate our own launcher from track builder itself, it could be cool, it isnt its own, just like a wrapper or front that then accesses content manager"
- 13:23: the single screen, kept in `briefs/t180_export_ai_line.md` (13:23).
- 13:26: "But see this changes the scope of the project a bit, it should be T-180 Launcher or a name for it, then inside of it it also has the track builder, but then it becomes a home for t-180s ontop of content manager, I even rememebred, and had the idea for skin making for the cars, since the UV mapping or whatever the fuck they yapp about is very hard to make skins unfolding the texture or whatever idk how it works, but if we can create a way to simplify the process as well for skin and livery making for the t-180s, that can be a thing too, even a dedicated track texture maker. It will be all packaged together, do you like that idea>"

## The shape (state; his to change)
One app, a home for T-180s, sitting on top of Content Manager (CM does settings, content install, CSP and the online lobby):
1. the single screen: car, track, time, weather, AI count and tier, Go through CM's link; results, media, content;
2. the Track Builder, inside it;
3. the AI driver: "Race the AI", and "Install AI car" built from the player's own installed car;
4. a livery maker: paint on the 3D car and have it projected onto the texture, so nobody unfolds UVs by hand;
5. a track texture maker.
Name: his ("T-180 Launcher or a name for it"). Not started. Proposed order in `loop/packet_t180_ai_driver_on_D_2026-12-03.md`, "Heard 13:23".
Open: the car's art is CC BY-NC-ND; whether a livery tool may ship a template made from the author's textures is to be read before any release.

- **13:53 (D), his word on the look:** "also for the design philsophy of the launcher wrapper, i guess go for the track builder aesthetic, with the corresponding themes. got it?" So the launcher takes the Track Builder's look and its same set of themes (read from the builder's own theme files when the build starts, not re-invented).

- **2026-12-05 14:00 (D), his words:** "also in the event all queued work is done some how, refine the launcher, even plan out and research how we can start to implement the track builder into it as well as other things like the idea for t-180 skin maker, track texure maker, even able to customize the underside apron of tracks by adding details or even images. You rememebr the plan for the launcher and what it should be rigth?" New in it: **the apron underside as a canvas** (details, or images placed on it) is a sixth part, beside the track texture maker. Ordered as the lowest priority of the night: after L296's queue is done, a plan and research pass only (no build), in this brief's shape, with the builder's look and themes (13:53, above).
- **2026-12-05 14:02 (D), his words:** "I wonder, can even sculpt and design the apron underside for more customizible feel?" Read with his 12-02 rule for the apron (`briefs/t180_sculpt_even.md`:128, 05:54): "even though the apron should look nice, the whole point of it is to stop the wheels from dropping under the track and clipping through it". So part 6 grows from images to shape: the catch band next to the road stays fixed (the collision part); everything under and beyond it is sculptable and paintable. Plan and research only tonight, with the rest of the launcher.
- **2026-12-05 14:02 (D), his confirmation:** "it wouldnt change the actual safety net part that catches the wheel, but the thicker underside that isnt rlly interacted with ever by the cars". To check in the research: whether that underside is exported as a physics surface or only as visual mesh, since a sculpted shape on a physics surface could still be hit by a car that falls past the edge.
- **2026-12-09 01:15 (L), his words:** "how about lets park the ai work, and do the track builder work, i dont even remember where we were for it". AI line parked after L311 (gears bar not met, handback/p-l311-gears-B_2026-12-09.md). Builder at v0.4.43, main ea93c66.
- **2026-12-09 01:31 (L), his words:** "so how are you going to plan to attack this, by researching how content manager works and how to make a wrapper around it that is intuitive, you should straight up copy the content manager UI structure for simplicity, have its own tabs that opens the track builder, then eventually the skin maker, track texture maker, the play menu exactly how it is within content manager. Its own UI theme that follows similar to the track builder if not the same, what do you think?"
  - Answers open question 2 (one app with tabs, the builder inside it). The name is still open.
  - Checked 01:4x: CM's source is public, gro-ove/actools, licence MS-PL (`gh api repos/gro-ove/actools`). Its top-level groups (`AcManager/Pages/Windows/MainWindow.xaml`) are drive, lapTimes, stats, media, workshop, content, server, settings, downloads, about. Drive holds Quick Drive (`AcManager/Pages/Drive/QuickDrive*.xaml`, one page per mode), career, challenges, online.
  - The librarian's plan: copy CM's STRUCTURE (its tabs and the Quick Drive layout) and draw it in the builder's themes. CM stays installed as the engine underneath: Go hands a race.ini to CM by `acmanager://race/config` (plan §3.1). CM's own settings, CSP and content install are linked to, not rebuilt.
  - Tonight: research and a mockup only (the budget hold). The build starts after he sees the mock.
- **2026-12-09 01:37 (L), his words:** "but how will people install it, will there be a release in trackbuilder repo, or will we make a new repo for the client itself? Also, will it just be an EXE you install and it auto finds your main assetto folder and content, the same accesss as base content manager, but then it also doesnt overwrite content manager, you can still open content manager and itd be normal, but then if you click T-180 HUB, it will open the wrapper around content manager. And then it will only show you the tracks made for t-180s and just the t-180s in the car list."
  - Name in his words: **T-180 HUB** (not yet confirmed as final).
  - Checked on L, 01:4x:
    - 14 car folders carry `t180` in their id (`ma_t180_*`).
    - 4 track folders carry `t180` in their id.
    - 5 tracks name T-180 inside `ui/ui_track.json` (Miandros, centrifuge, coast, hazenloop, ohyeah2389_t180testtrack).
    - thunderhead_raceway matches neither test. So an id filter alone misses TH; it needs a stamp at export for builder tracks, plus a pin list.
- **2026-12-09 01:41 (L), his words:** "shouldnt we copy all of the settings in content manager, but not CSP, so it is the base graphic settings and control settings, you know what I mean? Then you can make profiles just like in regular content manager, and it will even save the profile in base content manager. Will make it so people can tweak settings in both"
  - This replaces the 01:4x line "CM's own settings … are linked to, not rebuilt" for AC's base settings. CSP stays in CM.
  - Checked in CM's source (gh api, gro-ove/actools master) and on L:
    - CM's AC-settings pages are `AcManager/Pages/AcSettings/` (Video, Audio, Controls with wheel, keyboard and controller pages, General, System, View, Chase camera, Python apps, Damage displayer, Fanatec, presets per mode).
    - AC's live settings are `Documents\Assetto Corsa\cfg\*.ini` (video, controls, audio, assists, gameplay, camera_*). Both apps edit the same files, so a change in one shows in the other.
    - **Controls profiles** are AC's own .ini files in `cfg\controllers\savedsetups` (`ControlsSettings.cs`:40-47), shared by AC and CM. L holds 2.
    - **Video, audio and assists profiles** are CM's `.cmpreset` files under `%LOCALAPPDATA%\AcTools Content Manager\Presets\<Video Settings|Audio Settings|Assists>\` (`AcSettingsHolder.cs`:110, `PresetsManager.cs`:19). L has those folders. The Video folder is empty, so a video .cmpreset's inside has not been read: read one CM saves before the hub writes any.
- **2026-12-09 01:42 (L), his words:** "like we said we copy the whole structure of content manager even down to the settings". So the hub mirrors CM's whole navigation (its title groups and second-row links, research/cm_structure_map_2026-12-09.md §1), including the AC settings pages (not CSP). The T-180 tools (Build, Paint, Textures) are added to it. This replaces my 01:31 seven-tab strip.
- **2026-12-09 01:44 (L), his words:** "we dont need to worry about new versions of csp until after the new t-180 update, because if you are a t-180 main, you keep the version that works with the mod, ours isnt the newest, and even the new ohyeah t-180 update for the mod might not even be on any newer version, but if it is, we can think about copying the whole of CSP into the hub as well, meaning you dont have to go back and forth between base content manager and then the t-180 hub to change csp settings". CSP stays out of the hub for now. Revisit after the mod's next T-180 update: copying CSP's settings into the hub is a later option, not planned.
- **2026-12-09 01:46 (L), his words:** "do you think you could run some agents here to research how we will implement a skin/livery maker for the t-180? I have heard that it is a pain mapping the UVs to the cars, so i want to eliminate that completely, and the designs you want are put right onto the car the way you want it without having to guess". Three research agents were started at 01:5x, from plan §3.3, §3.5 and P6, with no repeat of them: (1) measure the T-180 cars' skin textures and UVs on L (mirroring, islands, texel density); (2) how Forza, GT7, iRacing/Trading Paints and CM's Paint Shop place designs without UVs; (3) the web pipeline one level deeper (editable layers re-baked, wrap across panels, mirrored UVs, seams, DDS output, picking).
- **2026-12-09 01:52 (L), his words, on C's mock:** "challenges and some of the tabs there wont rlly make sense for features we wont have in the mockup, there will be no career mode or championship mode, it looks too vibe coded for real. I want the design to be more like, Speed Raceresque then we had the trackbuilder. research speedracer theme. Idk"
  - Navigation: keep only what the hub will have. No career, championships or challenges. His 01:42 "whole structure" is now read as CM's structure for the features we keep.
  - Look: Speed Racer (the 2008 film first; the T-180 cars come from it), moving away from the builder's looks. A research agent was started at 01:5x, building on research/ai_slop_ui_survey_2026-10-29.md and ui_unslop_guide_2026-10-27.md, with no Speed Racer marks used.
  - The mock's next round waits for that research, so C redraws once.
- **2026-12-09 01:58 (L), his words:** "it would be cool if we had racing FX baked into animations within the client wrapper". Folded into L313 as an addendum before C's redraw. The FX are tied to moments, so they mark events instead of decorating (the Speed Racer direction's rules 9-10; ai_slop_ui_survey's motion tells):
  - DRIVE pressed: a start-light sequence, then speed lines and a wipe out.
  - A tab change: the layer wipe with a speed-streak edge.
  - A car or track selected: a light sweep across its card.
  - Loading or scanning: a tach needle sweep.
  - Respect reduced motion, and an off switch in the hub's own settings.
- **2026-12-09 02:07 (L), his words, on the round-2 mock (research/launcher_home_mock_r2_2026-12-09.html):** "i like the mockup better, defintelly on the right track,but will need to be refined for final product". Round 2 is the direction. Before P1 is built, two unknowns close (L314):
  - the CM launch link, proved on L;
  - CM's real AC-settings fields, read from AcSettings/*.xaml.
  Refinement items carried to the build: bundle the OFL fonts; draw the missing states (CM or AC not found, first run).
- **2026-12-09 02:39 (L), his word:** "go", the first build. L315 = P1 (plan_t180_launcher_2026-12-05.md:39-50): the hub shell in the round-2 look, with Home/Drive and Go through the CM link, in the builder repo (t180-track-builder, from origin/main ea93c66). Split three ways; P lands.
- **2026-12-09 02:43 (L), his words:** "i had this idea, you know how there is a massive window to show the car you picked? What if its like, not just a static image, but rather the window is its own screen showing the car with the skin equiped, and its in its own scene, and you can right click to turn it around like its on one of those circular things that turn it, and it has its own lighting and world behind it. You get what I mean? This means within the car select window is our own house made in world preview of the car drawn in for the users to see and spin around right clicking, you get what I mean?"
  - Read as a live 3D showroom in the car window: the car's kn5 with the chosen skin's textures, on a turntable, with its own lighting and backdrop. Right-drag orbits.
  - Checked in the builder (origin/main ea93c66): `tools/kn5.cjs` has `readKn5`, and the WebGL preview already draws kn5 materials the AC way (`app/preview/aclook.js`, `acshaders.js`, mapping from actools' Kn5MaterialDark).
  - Skins swap textures by file name (research/livery_cars_measured_2026-12-09.md). Not checked: whether the builder decodes DDS (DXT5, uncompressed, PNG named .dds).
  - Prior art: CM's own showroom (AcTools.Render).
  - The same 3D car view is the livery painter's canvas, so it is built once for both.
  - Queued as L316, after L315 lands (one lap at a time). L315's C draws the car window as its slot.
- **2026-12-09 02:48 (L), his words:** "and then, its like, in the window, you can click arrow right, and it will move the first car to the left off screen, and then it will spawn in the next car in the list to spawn into the preview coming in from the right on a new circular moving platform, think of like NFS underground 2, or any racing game menu where you see the car and it goes through them like in a showroom. We can also do different background themes to choose from, some can be more etheral like the themes in the track builder, but we can also make a real scene in a real garage with real blender design. So you get what I mean right, one them will be a real scene with real assets, and some could just be like, the voids of track builder with a ground and the circlular showroom platform. I like the idea of the camera moving in between the static spots of where all the cars spawn, so rather than the camera sticking into one spot and the cars scroll through the shot, but the shot itself moves around in the scene to where the cars are parked on the platforms in their relative spots. Like an interactable menu where its not just a list, but a whole world where you scroll to pick the car. The garage will have currated spots for each t-180, and the void themes will be more simple to make, since they can just be put anywehre in the space, vs the currated designed garage, the environment needs to fit where the cars spawn in their own spots inside of it."
  - L316 shape, my reading (to confirm with him):
    - Every car is parked on its own turntable at a fixed spot. The arrows move the CAMERA along a path to the next spot; the cars do not slide through the shot.
    - A theme is a scene plus its spots plus its lighting:
      - void themes, like the builder's: a ground and platforms, with spots generated anywhere;
      - a curated garage, made in Blender, with a hand-placed spot for each T-180.
    - Unweighed lean, my reasoning: the garage is exported from Blender with a named marker per spot (e.g. `spot_<car id>`) and a camera marker per spot, so the hub reads the spots from the file.
    - Load only the cars near the camera (current and next/previous), since a kn5 runs up to 30 MB.
  - To research before L316 is planned: NFS Underground 2's car select and other showroom menus; the scene format Blender exports to WebGL with markers; free-licence garage assets.
- **2026-12-09 02:51 (L), his words, on A's track filter:** "im pretty sure if you just look at the track geometry its easy to tell which is a t-180 track lol"
  - The proposed signal, my reasoning and not yet measured: the share of drivable road surface that is steeply banked. Road meshes come from surfaces.ini's valid-track keys, the steepness from the kn5 normals, and `tools/kn5.cjs` already reads kn5. T-180 tracks have walls and bowls; ordinary tracks stay near flat.
  - It covers tracks with no tag or name, as a third test beside the id and tag tests. The scan runs once per track and is cached, since track kn5s are large.
  - To prove before it ships: run it on every track on L and check that T-180 and non-T-180 separate with no overlap. Queued after L315.
- **2026-12-09 02:54 (L), his words:** "do you think, we can even change the material of the model of each car to customize it further? Like the finishes of the material on top of the livery designs and color of the models that make up the car, it could be interesting."
  - Yes: the car's own skins already do it, per skin. Checked on L:
    - `ohyeah2389_t180_mach6/skins/default/ext_config.ini` has `[INCLUDE: common/materials_carpaint.ini]` and `[Material_CarPaint]` with `CarPaintMaterial=BodyPaintMach6, MDecalPaint`, `BrightnessAdjustment = 0.7` and `FlakesK = -0.1`.
    - The same file carries InteriorPBR, Fabric_v2, Carbon and Glass blocks.
    - grx, gigerbon, gladiator and typea skins carry ext_config.ini files too. These are CSP features, which T-180 players run.
  - Two levers, my reading:
    1. Per part (material): CSP ext_config blocks written into the skin. Finish (gloss, flakes, carbon) and colour per material.
    2. Per pixel (on the livery): the body material's `txMaps` slot (grx_body: `color_pure_white_FFFFFF.dds`). In ksPerPixelMultiMap its channels drive specular, gloss and reflection.
       - Caution: a skin swaps a texture by FILE NAME, and a shared name like that may feed other materials too. A per-skin finish map may need its own name, which only CSP can point a material at. Not checked.
  - Which CSP keys tint a material's colour is not read yet: read `common/materials_carpaint.ini` and CSP's docs before planning.
- **2026-12-09 02:56 (L), his words:** "but see, one thing I need, is the track builder app, to exist within the hub, not opening its own program from it, but it exists within the window, and you can go back into the hub from it all within one program, It has made me also realize how different the UI is, it all needs to feel seemless."
  - Checked in C's L315 worktree: tauri.conf.json adds a "home" window and makes the builder's "main" window `create: false`, so Build would open a second window. That is the thing he rules out.
  - L315 change (addendum to C): ONE window. It starts on the hub page; Build takes that same window to the builder; a Hub slab in the builder brings it back.
    - Leaving the builder runs its unsaved-work ask (app/closer.js:24-25, 'save' | 'discard' | 'cancel') before the page changes.
  - Seamless look: a later lap restyles the builder in the hub's look (the Speed Racer tokens), so both read as one program. Order: after L315 lands, before or beside the showroom (L316); his call on which first.
- **2026-12-09 02:57 (L), his words:** "the UI in track builder should be the target, it is better"
  - This replaces the 01:52 direction ("more like, Speed Raceresque then we had the trackbuilder"). The hub takes the BUILDER's look (its themes, type, panels and controls), so hub and builder are one program in one look.
  - Kept from round 2: the pruned tabs, the layout, the one-window navigation and the racing FX (his 01:58), with the FX drawn in the builder's look. The Speed Racer palette, slant and fonts yield. My reading; to confirm with him on the next render.
  - Folded into L315 for C: style app/home from the builder's own theme tokens (app/lib/tokens.js and the builder's css), not from speed_racer_ui_direction.
- **2026-12-09 02:58 (L), his words, refining 02:57:** "but take our style for what we want the hub to be, and put it into the structure and UI of trackbuilder"
  - So: STRUCTURE and UI come from the builder (its menubar, panels, controls, layout patterns and theme system); STYLE comes from the hub direction (the palette, the racing FX and the hub's character). My reading: the hub's style becomes a builder skin, `app/themes/<hub>.css`, through the builder's own token system. Hub pages are built from the builder's components, and the builder can wear the same skin, so the two are seamless.
  - This corrects my 02:57 addendum 3, which dropped the style.
- **2026-12-09 03:00 (L), his words, on the showroom themes (L316):** "yes, but we also make the garage theme a real place, the rest of the themes are just like, the skybox with the added ground needed to hold the platform with the cars and their positions within space there"
  - Showroom themes = the builder's own themes. Each theme's sky (the builder's skins carry a sky, `--sky-style`, read by app/lib/tokens.js, with textures in app/themes/tex) plus a ground plane holding the turntables at their spots.
  - The garage is the one real place: modelled in Blender, with a curated spot per T-180.
  - So the hub theme a user picks styles the UI and sets the showroom's world at once. That is my reading, and fits his 02:58.
- **2026-12-09 03:03 (L), his words:** "but you also get what I meant about wanting the hub to be the main program everything else is housed in? So when you open the hub, and then go to trackbuilder, its in the same window, and there will be an option to return to the hub, prompting you the same way to save if it doesnt, and then it will be the same once we build the livery editor, the livery editor can take place right in the turnstiles or whatever place, not that you click it in the same area as you pick the car, but the livery editor option will build the same world that is shown in the car picker window. And then you edit and make the liveries from that world preview with the cars. But its also the same, when you exit it goes back to the hub all in one program seemlessly. Same for the track texture maker eventually, for that we just straight up say fuck you adobe and STEAL from how they made photoshop. Like you said, the best artists steal"
  - **The architecture rule:** the hub is THE program. Every tool is a mode inside its one window: Build (the track builder), Paint (the livery editor), Textures (the track texture maker).
    - Each mode enters from the hub and leaves by a HUB control.
    - Leaving asks the same save | discard | cancel as the builder's closer (app/closer.js:24-25), so every mode shares one leave rule.
  - **Paint:** it has its own entry, not a button in the car picker, but it builds the SAME world as the car picker (the theme's sky and ground or the garage, the turntables, the parked cars). You paint the car where it stands. The showroom (L316) is therefore Paint's stage, built once.
  - **Textures:** take Photoshop's working model: layers panel, tool bar, history, masks, blend modes, adjustment layers. Copy the conventions and the workflow; never Adobe's code, icons, names or files.
- **2026-12-09 03:05 (L), his words:** "is there currently a replay tab for saved replays in the hub, there should be a way to access and save replays just like the native function within content manager"
  - Today, in L315: Media has a Replays page in the tabs, but it is a "next" panel. A's `home_media` already lists replays and their folder, with `temp` = AC's autosave (handback/p-l315-home-A_2026-12-09.md).
  - CM's replay page, read in its source (gro-ove/actools e5e5c94, AcManager/Pages/Selected/SelectedReplayPage.xaml and .xaml.cs:263-268): Play, **Keep replay** (an autosave becomes a kept replay: its category is cleared and it is saved, so it moves out of `temp`), category change and clear, rating, Drive (the same car and track), rename and save, delete, show in Explorer, share.
  - Keep replay matters here: AC rotates `temp`, which is how his 12-05 04:08 replay was lost tonight (librarian/2026-12-09.laptop.md, L314 B read).
  - How CM starts a replay's playback is not read yet. Read it before the lap.
  - Queued as its own lap after L315: Media ▸ Replays, live.
- **2026-12-09 03:06 (L), his words:** "also, even though we parked the AI work, we should create the housing for it within the hub since it will be complete soon, we are just building this first"
  - The housing is the plan's P2 (plan_t180_launcher_2026-12-05.md:52-61):
    - Drive ▸ Race vs AI: a preset handed to CM's link. B's launch_race already takes aiCount, aiLevel and aiCar (handback/p-l315-launch-B_2026-12-09.md §2).
    - An "AI driver" place with Install AI car. It shows whether the AI car is installed, and the install button waits on the driver.
  - Still open, and not blocking the housing:
    - plan Q4: Install AI car needs Python today, and a player's machine cannot assume it;
    - the difficulty slider's two choices (handback/p-d697-slider-P_2026-12-05.md §3-4, his).
  - Queued with Replays as the next lap after L315, split across panes. It is built against the AI as it stands; the parts come later.
- **2026-12-09 03:06 (L), his words:** "so it makes sense for the solo play first, can start offline sessions by adding x amount of AI and their cars to spawn into the offline session with the player"
  - Solo first: an offline session (practice or race) with the player plus N AI, each AI with ITS OWN car, like CM's Quick Drive grid.
  - Change owed in launch.rs: B's spec takes one `aiCar` for every AI (handback/p-l315-launch-B_2026-12-09.md §2). It needs a grid, a list of opponents `{car, skin, level?}`, written as one race.ini CAR_n per AI. This is part of the AI-housing lap after L315.
- **2026-12-09 03:10 (L), his words:** "we should also plan to add in the server connect function first into the hub. We could just say fuck it to adding our own wrapper for the content manager popup window that lets you connect to the server and still use the native one, thoughts"
  - My answer: yes. Read in CM's source (gro-ove/actools e5e5c94):
    - `AcManager/Tools/ArgumentsHandler.Commands.cs`:190-194 routes `race/online` and `race/online/join`.
    - `ArgumentsHandler.Race.cs`:419-438 reads `ip`, `httpPort`, and `plainPassword` or `password`, then `JoinInvitation(ip, httpPort, password)`, which is CM's own join window.
    - So the hub lists T-180 servers and hands Join to `"Content Manager.exe" "acmanager://race/online/join?ip=<ip>&httpPort=<port>"`. CM does the car pick, password, content checks and join. The same CM route as Go.
  - Not read yet: where the hub gets the server list (the AC lobby list CM reads), and how a server is known as T-180 (its car list). Read before the lap.
  - Also found: a `replay` route (Commands.cs:245, `ProcessReplay(url, …)`), which bears on the Replays lap. Whether it plays a local file is not read.
  - Order, his "first": Online join comes before the AI housing, after L315.
- **2026-12-09 03:14 (L), his words:** "i dont think we should have a server list since there is only like two people who have persistent port forwarded servers, what people usually do is we just send the link for the server, you click it, and it causes content manager to open the server window to join. So we dont even rlly need to do anything for that regular servers without AI. People can join servers the same way they always have. What we will have to worry about eventually, is some how getting our AI to work for everyone at once on a multiplayer server, and I have no clue how that is going to work"
  - Ruled by him: no server list, no Online lap. Join links keep working through CM as they always have. This replaces the 03:10 entry's plan.
  - Open, his: the AI on a multiplayer server, for everyone at once. A research agent started 03:1x (librarian on L) maps the options before anything is planned.
- **2026-12-09 03:17 (L), his words:** "this might help: <a CM join link> this is a portforwarded server for a t-180 track". The link is acstuff.club's `race/online/join` with ip, httpPort and an encrypted password. Its address is not written here.
  - Read by the librarian with two GETs, `/INFO` and `/api/details`, on its HTTP port. That is the same public page CM reads when the link opens.
    - 8 T-180 cars (ma_ and ohyeah2389_), 12 slots, a T-180 track, password set.
    - No Server header, and `/api/details` is empty. Inferred: stock Kunos acServer, not AssettoServer.
  - Passed to the multiplayer-AI research agent: whether any AI path needs hosts to change server software.
- **2026-12-09 04:25 (L), his words, on L315's pictures (01_hub_drive, 30_builder_hub):** "i dont like the second Hub shown, i like the layout more of the first one, even if i didnt like the UI as much, the layout was solid. Also, The button where it says hub on the track builder is in a stupid location, seemingly right in the middle"
  - Read as: L315's Drive layout (a left column with the session and DRIVE; car and track stacked) loses to the round-2 mock's layout (research/launcher_mock_r2/shots/01_drive.png):
    - car and track side by side, large;
    - a conditions strip under them, then a stats strip;
    - a right column with Practice, Hotlap and Race vs AI, its settings, the grid, and DRIVE at the bottom right.
    - Keep L315's UI (the builder's structure and the hub skin). Online stays out (his 03:14). Only fields B's spec carries are live; the rest of the r2 fields are drawn as later.
  - The HUB button moves to the far left of the builder's title bar, before the wordmark, as a back control. It sat mid-bar because the builder's menus are centred.
  - L315 landing held until C revises.
- **2026-12-09 04:29 (L), his words, confirming:** "yeah the 01 that isnt the sigil one you opened was it, i like the formatting and structure of it, but now how the UI looks filling in the structure". The layout is round 2's (launcher_mock_r2/shots/01_drive.png). The UI filling it is L315's (the builder's parts and the hub skin), not round 2's own. That is C's revision as ordered at 04:25. ("now" read as "not".)
- **2026-12-09 04:43 (L), his words:** "but see also, we have to copy the exact same design philosophy from track builder so that it looks like the same program not some vibe coded slop every page looks different type shit"
  - Checked: the builder has NO written design rules. There is no DESIGN or style doc in its tree (`git ls-tree` on origin/main); its look lives in `app/index.html`'s `:root` tokens and base CSS, and in `app/themes/*.css`.
  - Plan: (1) write the builder's design philosophy down, read from its own code with line citations: tokens, type scale, spacing, the radius factor, panels and sections, buttons and fields, the title bar and menus, states, and copy voice. (2) Every hub page follows it. (3) A test fails any hub page that brings its own colours, sizes or one-off components instead of the builder's.
  - Prior room sources to build on: research/clean_ui_design_sources_2026-11-26.md, research/ui_unslop_guide_2026-10-27.md.
- **2026-12-09 06:41 (L), his words, after the first live hub:** "the hub looks decent for how it is now. one thing that I want fixed straight away, when you click builder, it then prompts you into another button press, it should auto open the moment you click builder"
  - Seen in P's live 03_hub_build_tab.png: the Build tab shows a card with "Open the Track Builder"; a second press is needed.
  - Reading: pressing Build opens the builder at once, with no card in between. The same rule holds for any mode tab that is a whole program (Paint and Textures, when they exist). He also sent an image at 06:4x that arrived on the librarian's side as a placeholder only.
- **2026-12-09 06:49 (L), his words, as two screenshot names** (C:\Users\zackn\OneDrive\Pictures\Screenshots\):
  - Content Manager's Quick drive screen: "we are missing so many functions from the drive screen, we need to replicate every function"
  - Content Manager's Settings ▸ Assetto Corsa ▸ Video: "also for the settings we copy everything and then add our own section for the hub settings in the global content manager settings within the wrapper"
  - Seen in the first picture, beyond what the hub has:
    - modes: PRACTICE / HOTLAP / RACE / MORE ▸ (CM: Drift, Drag, Time attack, Track day, Weekend, Custom);
    - stats: best lap, best lap on this track, driven in car, driven on track;
    - the assists preset (Pro) and its fields; tyre blankets, car-specific controls, extended physics;
    - conditions: real conditions, ideal conditions, temperature, wind with direction, track state (Green);
    - hotlap options: penalties, ghost car, do not record ghost, ghost advantage; ballast and restrictor;
    - presets: save preset, share link; the skin picker.
  - Still out, by his earlier words: career, championships and challenges (01:52); a server list (03:14).
  - Reading of the settings word: the hub's Settings tab carries CM's settings whole (Content Manager, Assetto Corsa, Custom Shaders Patch), plus one section of its own for the hub.
  - Prior art: research/cm_acsettings_map_2026-12-09.md (A, L314) maps the Assetto Corsa tab in 381 rows. It does not map CM's own tab, the CSP tab, or Python apps, App windows, Damage displayer, Fanatec and Presets per mode (its "Not mapped" section). CM's Quick drive source is in the local clone, C:\consonance-scratch\a-l312\actools\AcManager\Pages\Drive\QuickDrive*.
- **2026-12-09 07:02 (L), his words:** "but see, some of it is also not related to t-180s. i just realized, content manager is for all cars, so some options dont apply"
  - Reading: parity means every function that applies to T-180 racing, not every CM control. The plan gives each mapped item a column: applies to T-180 (yes / no / his call), checked against the T-180 cars' own data where a file can settle it (their data.acd/ini, the tyre and fuel sections), not guessed. Items that don't apply leave the hub, or sit behind an "all cars" switch if he wants one.
- **2026-12-09 07:04 (L), his words, as a screenshot name with red marks on CM's Quick drive:** "this should narrow it down look for the things i crossed out meaning dont add this"
  - **Crossed out, so not added:**
    - Career and Championships;
    - "Switch to full version";
    - Real conditions and Ideal conditions;
    - MORE ▸ (the extra modes);
    - the assists preset (Pro);
    - Tyre blankets;
    - Car-specific controls;
    - Use extended physics.
  - **Kept, so the Drive page carries them:**
    - car + skin, track + layout;
    - the stats: best lap, best lap on this track, driven in car, driven on track;
    - Practice / Hotlap / Race;
    - Penalties, Ghost car, Do not record ghost car, Ghost car advantage;
    - Ballast and Restrictor;
    - Time; Weather; Track state (Green); Temperature; Wind and its direction;
    - Save preset, Share link, Go.
  - Open for the plan:
    - With the assists preset out, the hub's races still take CM's last-used assists (B, L317 §1). The plan proposes one fixed T-180 assist set or "leave CM's", for his word.
    - CM's share-link format is in a closed dll (B §5), so "Share link" needs a design of our own or CM's.
- **2026-12-09 07:10 (L), his words:** "i almost want to see the world the cars load into on the turnstile, like ofc we didnt do the garage work yet, but i want to see how it would look with the void themes and ground added, also i want there to be like good lighting effects to showcase the car, like tbh id love ray traced lighting in the previewer for it. Would be so dope, and hopefully could run easily on everyones pcs since its just cosmetic within the hub. I almost had an idea, the background layer itself, is the window, or layer that is showcasing the world or show room of cars, and all the UI elements would be elegantly placed ontop of it in an optimized way to let you see the car"
  - Reading:
    - a prototype he can SEE: the T-180 car (kn5 + skin) on a turntable in each void theme (builder sky + ground + platform);
    - showcase lighting;
    - the 3D world full-bleed as the hub's background, with the UI floating over it, placed to leave the car visible.
  - **Research, same turn:**
    - three-gpu-pathtracer (gkjohnson; WebGL2, on three.js) is real path tracing in a browser. It is PROGRESSIVE: each frame adds a sample, and the image converges when nothing moves. Its author says performance has work left, and there is no good JS denoiser.
    - So the honest design is hybrid. Still, the car path-traces to a near-photo; moving or spinning, it is a fast PBR raster with an environment map and soft shadows, which runs on modest PCs.
    - Not checked: frame rates on his or anyone's hardware. The prototype measures it on L.
  - A new dependency in the product needs his yes; a prototype in scratch does not.
- **07:1x (L), his words:** "look into our dreamzone rt work"
  - **Found:**
    - DreamZone 3 (`C:\Users\zackn\Downloads\dreamzone-3`, c2af9d9) is the room's own hardware ray tracer: C++ on DX12, with inline DXR ray queries (`render/shaders/dz.hlsl`:123-124, RayQuery; compute TraceCS and TraceCS2).
    - It has one or two bounces of indirect light (dz.hlsl:44-46, giBounces), a temporal blend with last frame (:6), a spatial filter (filterPasses), TAA, and ray masks per instance (D651, `handback/p-d651-render-C_2026-11-11.md`).
  - **Its lessons, which a spinning car will hit:**
    - his own words (`briefs/dreamzone2_the_game.md`:507-508): grain, and "shimmering after images" where a moving body cuts the lighting;
    - C's registered fix order (`handback/p-l165-render-C_2026-11-11.md`:176-180): per-instance motion vectors, a disocclusion term, and a depth- and normal-guided spatial pass;
    - the two-bounce experiment in `Desktop\dz3-gi-experiment` (D).
  - **What it means for the hub:**
    - DXR lives in native DX12, which a WebView2 page cannot call.
    - So there are two arms: (web) three.js with progressive path tracing when still and PBR raster when moving; (native) a DX12 ray-traced layer UNDER a transparent WebView2, the hub's UI floating on it. The native arm is his "the background layer itself is the window" taken literally.
    - DXR needs an RT-capable GPU, so a raster fallback is required either way.
- **2026-12-09 07:13 (L), his words:** "but you get what I mean when I say like, the background layer of the whole drive screen, is the world, with the car chosen picked right center, underneath the UI, it means we dont need to keep the showroom confined into a window within a window, it is the main window"
  - Ruled by his words: the Drive screen's whole background IS the 3D world, edge to edge, with the chosen car dead centre. There is no showroom panel or window-in-window. The Drive controls are laid over it and arranged around the car so the car stays clear. This replaces the earlier "live 3D showroom in the car window" reading (:62).
  - For the layout: the controls take the edges and corners (car/track pickers, stats, mode tabs, conditions, hotlap options, Go), and the centre stays empty for the car. Picking a different car or skin swaps it in the world. The design tokens and skins still govern every control (DESIGN.md).
- **2026-12-09 07:20 (L), his words:** "but now, also, when we get the livery editor, it brings all the drive and hub UI away and brings in the new photoshopesque ui and features, but the overall screen should be less cluttered to see the work you are doing to the cars. Same for the track texture maker when the time comes, the drive and hub ui ascend and change into a new mode."
  - Reading:
    - **Two layers.** The WORLD (sky, ground, the car or the piece being worked on, the lighting) stays. The UI over it is a MODE that swaps: Drive/hub, the Livery editor (a Photoshop-like set of tools, sparser so the car shows), and later the Track texture maker.
    - Changing mode, the old UI "ascends" away and the new one comes in; the world stays put.
  - Now: L318 builds the Drive UI as one mode layer over a world layer it does not own, so the Livery editor can replace it later without touching the world (plan L318 addendum).
- **2026-12-09 10:25 (D), his words:** "top out at CMs temps, the grip of the tracks are tethered to the friction values of the track geometry given by the creator?"
  - Ruled by him (N1): the temperature sliders top out at CM's: air 36 °C, road 60 °C (`handback/p-l318-launchread-O_2026-12-09.md` N1). Not the doubled 72/120.
  - His question on grip, answered by the librarian (AC's model, not checked this turn): the base is the creator's per-surface FRICTION in the track's `surfaces.ini`; the track state (`[DYNAMIC_TRACK]`) is a percentage of that. His CM sends SESSION_START=200 today, a leftover value (O F1). Whether AC applies 200 % or caps it is not known. One read of AC's own surface-grip value in a live session settles it, before F1 is put to him again.
- **2026-12-09 11:09 (D), his words, after the world looks (artifact 54Zfb3QAPnpFBPAfByjgmj) and C's first Drive screen (artifact PPSwrU89B3gd9mpD6aJdu5):** "I liked the world themes and the ray traced lighting for the scene with the cars on the turnstiles, but I think there could be subtle environmental details in the world to make the lighting make sense in the environment instead of it being a background where the light doesnt do anything, also the newest artifact u opened shows way too much clutter, with a middle window where there shouldnt be one bc the background is the window for the car to sit."
  - **World (A):** the looks and the traced lighting are liked. Each look gets subtle details that MOTIVATE its light: the car's key, fill and rim come from something visible in the world (light strips, an overhead source, the skyline's glow), and that light lands on the world too (pools on the ground, the platform, the haze). Not a backdrop the light ignores.
  - **Drive (C), a correction:** there is NO middle window. C's placeholder framed a box at the centre; the background itself is the window, edge to edge, and the car sits in it. The placeholder is full-bleed (A's raster picture behind the UI), with nothing framed at the centre.
  - **Drive (C), clutter:** too much on screen. Fewer and lighter panels; the less-used controls fold away (the grid list, car and rules, wind detail); the track picture panel goes. The car must dominate the first look.
  - Still unanswered by him: the settle time vs a denoiser, and the tyre-sidewall mark.
- **2026-12-09 11:12 (D), his words:** "I want a real time preview of it. No load time. When you open t-180 hub and on the drive screen, appearing, changing cars, changing themes, skins, rotating the car, all of it needs to happen instananiously."
  - Reading: the progressive path tracer (16-33 s to settle, A §D707) is out as the live view. The traced pictures become the TARGET look, and the live world must reach it at the display's refresh rate (memory: preview at refresh rate, 6.9 ms at 144 Hz).
  - Approach (librarian's, to be measured): bake the expensive light ahead of time, per theme (environment lighting, the ground's light pools and contact shadow), and render the car with real-time PBR plus screen-space reflections, tuned against the traced picture. The native DXR arm (DreamZone) is the fallback if the raster cannot reach his eye.
  - "No load time" for every action: open, car change, skin change, theme change, rotation. Each gets a measured budget: one frame for rotation; nothing he can see as a wait for the rest. Means: car meshes and skins parsed and cached ahead, shaders compiled before first view (the 2.9 s first compile goes), theme lighting precomputed.
- **2026-12-09 11:13 (D), his words:** "We could have like, a subtle intro like we do for consonance, but for t-180 hub, giving us a few seconds to start loading shit in the background, just an extra idea"
  - Reading: a short opening animation, in the spirit of Consonance's signal intro (`consonance/ui/index.html`), that covers the preload: shader compile, the cars and skins, each theme's lighting. Skippable by click or key, and it ends early if the load is done. It must not hide an unbounded load: A's timing table says what fits inside the intro's few seconds.
  - Queued as a piece after the world and the Drive revision; not started.
- **2026-12-09 13:19 (D), his words, on the revised Drive screen (artifact PPSwrU89B3gd9mpD6aJdu5 v2) and the live world (54Zfb3QAPnpFBPAfByjgmj v2):** "should be good i like the look for now"
  - Read: the Drive screen revision is approved for the landing (E's Settings, then C's Drive, one install on D, the live checks). The live world's look is approved for now.
  - Not covered by it (named trade, needs its own yes): three.js entering the product as the world layer. The look-change hitch (~50 ms) is queued for the world's integration lap, since his 11:12 asks for instant.
- **2026-12-09 13:42 (D), his words, on the live preview:** "i had an idea, when you right click, you can alter the spin, but also when you drag it fast and let it go, it auto slows down overtime back to the base rate turn rate, it would be cool lil detail"
  - Built in the preview (`a-d707/world/view.html`, scratch): right-drag turns the car; on release the fling speed carries on and eases back to the base rate (0.36 rad/s, time constant 0.9 s); the context menu is suppressed. Headless check: base 0.36, after a fling 24.3, after 1.5 s 3.4, after 4.5 s 0.47 rad/s. Carried into the hub's world layer when it lands (right button, so left clicks stay with the UI).
- **2026-12-09 13:45 (D), his words, on the live preview:** "now, shouldnt we make like, all the t-180s in a symmetrical circle with how many there are, and they can be seen in the background of each other when the camera moves between them, you know?"
  - Reading: a showroom ring. Every installed T-180 on its own turntable, spaced evenly on one circle (N = however many he has). Choosing a car moves the camera to that car, and the others stand in the background. Car change becomes a camera move that starts on the same frame, not a swap.
  - Costs to measure, not assume: all 18 cars converted (2 are today); the GPU cost of 18 cars plus reflections, so distant cars likely need a lighter level of detail; the baked floor light now covers the whole ring; the preload of 18 cars against the intro's few seconds (A's estimate: over 3 s if all are loaded up front).
  - Open for the build: camera outside the ring looking in (the far cars behind the chosen one) or inside looking out. The librarian's lean: outside looking in, since his words ask for the others "in the background".
- **2026-12-09 13:46 (D), his words:** "it could be like, the car selected the lights come on, almost as if to showcase"
  - Reading: each turntable on the ring has its own fixtures; the others sit dim. When a car is chosen its lights power on (a short ramp, like stage lights), and the last car's fade down. A showcase moment, timed with the camera's glide.
  - For the bake: the floor light can no longer be one fixed picture. Each slot's lights are baked on their own and blended live by each slot's power (additive, cheap), so the pools come up with the lights.
- **2026-12-09 13:47 (D), his words, replacing the 13:46 reading:** "no light would be better then it makes it easier to run and load? the lighting only exists on the car when you pick it, when you change cars, the light moves to the next car location as the camera moves"
  - Ruled by him: ONE light rig (the bars, blades and floor ring), on the chosen car only. The other cars stand unlit, lit only by the look's sky. Changing car, the rig travels with the camera to the next slot.
  - Why it is cheaper, and true: one set of lights instead of N; one baked floor pool per look, made in the rig's own frame, that slides with the rig, instead of one per slot.
- **2026-12-09 13:48 (D), his words, correcting the librarian's reading of 13:47:** "well its not just one set of lights, there will be eighteen, just only one is on at a time"
  - Ruled: every slot has its own fixtures, visible as objects (housings, bars, blades, ring), dark when off. Only the chosen slot's are ON. Changing car switches the old slot off and the new one on as the camera glides.
  - Cost stays low: the fixtures are cheap geometry; only one slot is a light source at a time, and the baked floor pool (in the rig's frame) is drawn at the lit slot only.
- **2026-12-09 13:51 (D), his words:** "I want how the camera moves in between the cars, to be like, research that one meme where it was like roblox devs were making cracked dopamine farming adhd animation, i want something smooth and like fov shift with the movement"
  - Searched (two web searches): the meme itself was NOT found. Found: Roblox devs' FOV tween on UI open (PLS DONATE's zoom-out, DevForum), and "juice" talk (screen shake, overshoot, tweens). Asked him for a link.
  - The move, as specified for A (tunable, his eye decides): a short anticipation (the camera eases back a touch), then a fast glide around the ring on a smooth curve, the FOV widening with the camera's speed (a speed kick, like boost) and snapping back with a small overshoot as it lands; the chosen slot's lights come on at arrival. Target about 0.5 s. Every value is a constant he can tune live in the preview.
- **2026-12-09 13:52 (D), his words:** "half second sounds right". The glide stays at about 0.5 s as the default.
- **2026-12-09 13:54 (D), his words:** "going to bed, try use up the rest 8% of usage finishing up the plans for the hub. do you have the plasn". The whole road is now one map: `loop/plan_t180_hub_roadmap_2026-12-09.md`.
- **2026-12-09 13:56 (D), his words:** "but there was more than that". The roadmap was rewritten from the whole brief: 23 pieces, the architecture rules, his 8 open calls.
- **2026-12-09 13:59 (D), his words, with a screenshot of the installed hub (exe 13:56, P's landing):** "no cars, still loading" (file name: "this is all that comes up the loading takes way too long").
  - Seen in his picture: the Drive panels at the edges over an empty dark background; the scan's needle still turning; "24 T-180 cars · 56 tracks"; Air at 0 °C.
  - Read: (1) no car because the world is not in the product yet (piece 9, three.js unanswered), and C's placeholder draws only the look's sky and ground; to him the screen is empty. (2) The load is too long: measure the scan on his machine. (3) 56 "tracks" means the T-180 track filter (piece 12) is not in; the count is every track. (4) Air 0 °C looks like a wrong seed from his CM.
- **2026-12-09 14:01 (D), his words, correcting 13:59:** "the slow loading was i thought a thing bc no car spawns, but its bc its not even in yet, so not rlly slow loading". The scan-timing order is withdrawn; the air 0 °C check stands.
- **2026-12-09 22:55 (D), his words:** "i want to see the car in the world and move between them. do next up". Read as his yes on three.js in the product (the named trade, roadmap open call 1). Lap L319: `loop/plan_l319_world_in_hub_2026-12-09.md` (A world in product, C intro + mount, E T-180 filter, P lands).
- **2026-12-09 22:58 (D), his words:** "but is three js the right way". Answered: yes, with the alternatives weighed (the builder's own WebGL renderer, Babylon, a native Rust renderer). The trade named: two renderers in one app until the builder's preview moves onto three later. L319 proceeds.
- **2026-12-09 23:02 (D), his words:** "okay do it". His named yes on three.js in the product, confirmed. L319 runs.
- **2026-12-09 23:20 (D), his words:** "do you think after you get the work done you planned, you can make the next release, push and commit all, but dont need to make a handoff for the laptop, work the rest of the night here until usage runs out."
  - His word for the release: after L319 lands, builder main takes p-l315-land (L315 + L318 + L319, one batched release), version 0.5.0 (the app becomes the hub; my call), plain changelog, no lap ids.
  - No laptop handoff tonight. After the release, the night runs on the roadmap's order until the budget ends (loop/plan_t180_hub_roadmap_2026-12-09.md, "Tonight after the release").
- **2026-12-10 03:40 (L), his words, on 0.5.0 installed:** "damn the main hom screen looks so sick with how the cars sit and look, but i wonder, there is no anti aliasing or its too low resolution"
  - **Checked in the code, both are true** (builder main bb49977):
    - `app/home/world/world.js`:201 creates the renderer with `antialias: false`, and there is no FXAA/SMAA/TAA pass;
    - `:79` sets `PIXEL_RATIO = 1`, so the world draws at CSS pixels. On a screen scaled above 100 % it renders below the screen's resolution and is stretched up; the UI text stays sharp.
  - **For the next session:** turn anti-aliasing on (MSAA in the renderer, or an FXAA/SMAA pass), and render at the device pixel ratio, capped. Measure the frame time against the world's budget on both machines, and offer a quality setting if the cost is real. His eyes judge the look.
  - **His ruling, 2026-12-10 03:41 (L):** "it should at least scale to the users display resolution first, then we will see if it needs AA. but write that down for the desktop when we get more usage later this week."
    - Order: (1) the world renders at the display's resolution (the device pixel ratio, not 1), then (2) his eyes on the result, and AA only if he says it still needs it.
- **2026-12-09 04:49 (L), his words, found unfiled on 12-12 by a transcript check:** "im sure there was a design behind it, we worked hard to get it right, maybe you just didnt find it. look into the trackbuilder repo". Belongs with 04:43: the hub takes the Track Builder's existing design system, not a new look.
- **2026-12-12 00:33 (L), his words, on the roadmap page:** "there was more for that though, like a broader plan, i dont think maybe you saved all my brain storming". Checked: his 12-09/10 hub messages against this brief, the L318 plan, the journal and the notes. 04:49 was the one hub idea not filed (above). The page now carries the whole idea, area by area, each with his time stamp and its roadmap state.
- **2026-12-12 00:38 (L), his words, on 0.5.0:** "one bug i noticed in current design, if you swap cars, and can see the old one you were on in the backgroud, the floor ring light is still on there. Also, damn it runs smooth, but it rlly cranks my pc up performance wise, i know many people dont have as good PCs, so we might need to optimize the lighting a shit ton"
  - Bug: after a car change the previous slot's floor ring still glows. Code to read (bb49977): world.js :236-250 (the floor light, the lit slot's pool in `Efix`), :286 `setGlow`, :396-400 (litSlot emissive on change), ringlayout.js :29-57 (KEY bars, FILL floor ring, RIM blades).
  - Load: the frame is a scene pass + SSR (world.js :456-468), RectAreaLights per lit slot (:207, :381), on WebGPU. L325 raising the pixel ratio adds to this, so L325's measurements feed the optimisation lap.
- **2026-12-12 00:41 (L), his words:** "also picking from a list is good, but you should be able to click the right or left side, maybe UI arrow or something that fits the style, and it brings you the car next to you, but keep the list as well for quick selecting. Also, I had this idea when I had no usage, but when you press drive and launch, the effect drags the screen to the side, but then it comes back to the regular hub screen like the effect did nothing, make the effect move into a new screen that shows the screenshots or thumbnail and layout of the track that is loading. You know what I mean?"
  - (a) Car stepping: on-screen left/right arrows in the hub's style, either side of the car, the same glide as the ← → keys; the list stays for quick picks.
  - (b) A loading screen: DRIVE's launch-out wipe (page.js :135, layer.js :379 `fx.launchOut`) lands on a new screen showing the track that is loading: its preview picture and its layout outline. AC keeps both per track and per layout: `ui/preview.png` and `ui/outline.png` (22 tracks on L have both; layouts under `ui/<layout>/`). It holds until AC is running, then the hub returns when the race ends.
- **2026-12-12 00:43 (L), his words:** "make the slow glide to the side when you click take longer, so it like, gives more time to appreciate the animation"
  - Read as the car-to-car glide (world.js :53-66 `GLIDE`: T1 0.5 s one slot, +0.05 s a slot, T_MAX 0.85 s; his 13:52 on 12-09 was "half second sounds right"). The librarian's proposal: T1 1.0 s, +0.08 s a slot, T_MAX 1.6 s, the same curve and FOV kick, scaled. He judges by eye; one constant to retune. The DRIVE wipe (page.js :145, 420 ms) is the other "to the side" motion; it becomes the way into the loading screen (00:41).
  - **00:43 (L), his confirmation:** "also i meant for when you click the arrow to change cars". So the car glide (GLIDE), as read; in L328.
- **2026-12-12 00:46 (L), his words:** "the intro is too fast, doesnt even let us get time to load, which was the original idea for it" (his 12-09 11:13: "giving us a few seconds to start loading shit in the background").
  - Read in the code (bb49977): intro.js ends AS SOON AS the load is done (:5), has no minimum, and is capped at 4 s (:17 CAP_MS 4000). It plays a 1.1 s resolve and then a 1.4 s lap light (:18-19). page.js :232 waits on `Promise.all([scanned, worldReady])`. A's L325 bench: the world is ready at about 2.4-2.5 s, and the chosen car's full skin then streams in with a ~0.5 s hitch. So the intro ends mid-animation and the loading carries on behind the hub.
  - The fix (the librarian's): the intro covers the WHOLE load. Every car is placed and the chosen car wears its full skin (the hitch happens under the intro, never in view). A minimum lets the animation play out: the resolve, at least one full lap, and the name. The cap is raised so a slow PC is still covered. His eyes judge the length.
- **2026-12-12 00:47 (L), his words, on the intro's look:** "maybe make, more complicated racing lines that come together like one, too much like consonnce intro, make it so its real racing lines on a track coming together"
  - So the intro stops borrowing Consonance's three waves. Several real racing lines (cars' different lines through real corners: wide entries, late apexes, a dive up a bank) are drawn along a track and converge into the one racing line, then the light laps it and the name comes up.
  - The track it draws on: one made with the Track Builder itself (ours, no other author's art). The librarian's lean is not weighed; P names the options.
- **2026-12-12 00:48 (L), his words:** "or maybe something else entirely, something unique and abstract conveying T-180S"
  - So the look is open: the track-lines idea (00:47) is one candidate among several. What makes a T-180 (research/t180_car_how_it_works_2026-11-27.md "Answer first"): its downforce pulls along the car's OWN down axis, so it sticks to banks and walls; it corners sideways, with a rear jet that spools up as the drift angle grows; its four wheels steer independently up to a full turn; and it has jump jacks.
  - Candidates sent to P as concepts for him to pick (librarian's list, not weighed): (1) real racing lines converging on a builder-made track; (2) "down is the road": a ribbon of road twisting through a bank into a wall, with a light that stays stuck to it; (3) the sideways drift: the body angle swings away from the path while a jet trail grows; (4) the 180: a mark that turns half a revolution and lands as the name.
- **2026-12-12 00:52 (L), his words, the world's lighting direction:** "i think we should refine and optimize the path tracing as much as we can to make it look beauitful, but once we do, we make conventional lighting tricks and technique mode that also looks just as good, but can run on older hardware which most people will have. Since its not a game, we can afford to go a little insane with the fidelity, the goal though is to have the framerate locked to the users refresh rate, also an idea, when the race opens, the window shuts down for a sort of performance mode so its not drawing the cars and lighting in the garage while you actually race in assetto. then when it closes, it comes back"
  - Today (bb49977): the path tracing is offline only. The floor light is baked by the D707 prototype at about 1,000 samples a pixel (world/bake/README.md). The live frame is raster: area lights per lit slot, SSR, and the baked floor.
  - His shape, in order:
    1. a path-traced mode refined to beautiful (fidelity first; "a little insane" is allowed, since it is not a game);
    2. then a conventional-technique mode that looks just as good on older hardware;
    3. in both, the bar is the frame rate locked to the user's refresh rate;
    4. a race mode: while AC runs, the hub stops drawing the world (cars and lighting), and it comes back when the race closes.
  - The librarian's add (a lean, to research): the path tracer is also the reference the conventional mode is tuned against. A showroom is mostly static, so the path tracer can bake what the conventional mode uses (lightmaps, probes, reflection cubemaps), and the two then match by construction.
- **2026-12-12 00:54 (L), his words, a new idea:** "if anything i just had an idea, the hub, if you have a second monitor, becomes like a TELEMETRY HUB for the session, showing you the LAYOUT, your position on it, all the right telemetry we would need to make it cool but also useful. But say if the user only has one monitor setup, it will detect and not work since they can only see the game, you get what I mean?"
  - Read with his 00:52 race mode: ONE monitor means the hub goes quiet while AC runs (race mode); TWO monitors means the hub moves to the second screen as a live telemetry screen for the session.
  - Prior art in the room: P's L318 grip read (`handback/p-l315-landing-P_2026-12-09_evidence/l318/grip.ps1`) already reads AC's shared memory (`Local\acpmf_graphics`; surfaceGrip at offset 280, handback :396). AC also publishes `acpmf_physics` and `acpmf_static`. The AI work's CSP Lua harness records position, speed and events per frame (the `rec_*.tsv` files).
  - Layout and position: AC's track `ui/outline.png` and `map.png` with `data/map.ini` (scale and offsets from world to map), the same pictures L329's loading screen uses.
  - T-180 telemetry worth showing comes from the car itself (research/t180_car_how_it_works_2026-11-27.md): drift angle, jet spool, downforce on or off (no surface under the car), jump-jack state, plus speed, gear, lap and delta.
- **2026-12-12 00:55 (L), his words, refining 00:52:** "i mean it doesnt have to be full path traced, it should be ray traced like dreamzone, it still conveys light and darkness good, right?"
  - So the top mode is HYBRID ray tracing as in DreamZone 3 (this brief, the "07:1x" entry of 12-09): raster first hits, then traced shadows, occlusion and 1-2 bounces of indirect light, with temporal and spatial denoising. It is not a full path tracer.
  - The constraint carried from 12-09: DXR is native DX12, which a WebView2 page cannot call. The two arms are (web) ray queries done in WebGPU compute against our own BVH, and (native) a DX12 traced layer under a transparent WebView2. DreamZone's known artefacts (grain, "shimmering after images" on a moving body) and C's registered fix order (handback/p-l165-render-C_2026-11-11.md :176-180) apply to a spinning car.
- **2026-12-12 00:56 (L), his words:** "well what if we do a directx 12 one, what if we used the wrong archtetecture for hwat we want"
  - The librarian's read (a lean; A's L331 file weighs it):
    - The web stack is right for the UI and the builder: about 54,000 program lines in JS, every mode, and the themes.
    - It may be wrong for the WORLD alone, if he wants hardware ray tracing. WebGPU has no ray-tracing API; DXR is DX12-native.
    - The hub is Windows-only anyway (AC is), so DX12 costs no reach.
    - The seam already exists. The world is a separate layer the modes do not own (layer.js :8, `mount({ world })`; the L318 two-layer rule, his 07:20 of 12-09). So a native world can replace the three.js one without a rewrite.
    - DreamZone 3 (C++/DX12/DXR, on L at C:\Users\zackn\Downloads\dreamzone-3) is the room's own starting point.
    - The hard parts:
      1. compositing a DX12 swapchain under a transparent WebView2 in one Tauri window;
      2. passing mouse input (drag, fling) through to the native layer;
      3. car loading (kn5) in C++;
      4. a raster fallback for GPUs without RT.
  - Proposed: after A's research, a SPIKE before any decision. One T-180 on a turntable, rendered by a DX12 layer under the hub's WebView2 with DXR shadows and one bounce. Measured against the refresh rate on L, with drag passing through. If the spike fails any of those, the web arm stays.
- **2026-12-12 00:59 (L), his words, the ruling:** "fuckkk, well better, simpler idea, lets just take what we have now and some how make it run smooth, load fast, and look good, it already looks pretty damn sweet, but i want to crank it up 20493 notches"
  - RULED by him: stay on the current stack (three.js on WebGPU in the hub's window). The native DX12 arm and the live ray-tracing mode are dropped for now; they stay in this brief (00:52-00:56) if he reopens them.
  - The goal has three parts, each measured: run smooth (the refresh rate is the bar), load fast (open, car change, skin, theme: no visible wait), and look far better.
  - The path tracer keeps its role as the BAKER: it already bakes the floor; it can bake more of what the live frame then just reads.
- **2026-12-12 01:02 (L), his words, a catch on the librarian:** "well tell me your plan, i think what you should have started with was researching brilliant and clever lighting techniques beyond what we already do to make the environment better"
  - His catch, and it holds: the librarian went to architecture (path tracing, DX12) before researching what lighting techniques could do on the stack we have. The research should have come first.
  - L331 widened to "clever techniques beyond what we do", with the librarian's candidate list to verify, refute or beat, in the chair ring of 01:0x.
- **2026-12-12 01:03 (L), his words, the art direction for the world:** "I like the idea of GT scapes but more abstract like in the racing ether in the racing dimension type beat"
  - So: the car sits lit and grounded as GT7's Scapes do it (the light on the car matches its place exactly), but the place is abstract, a racing dimension. Not a real location: a space made of racing itself (light, lines, speed, depth) that the car belongs to.
  - It shapes the void looks (his 12-09 03:00: the garage is the one real place; the other themes are skyboxes with the ground for the platform). It also echoes the intro concepts (L330) and his 00:47 racing lines.
- **2026-12-12 01:04 (L), his words, the layout follows from the racing dimension:** "but see this would mean, each t-180 isnt just in a circle, but flies around to their own unique set pieces, within reasonable proximity of each other."
  - Reading (librarian's): the ring of turntables (ringlayout.js) gives way to a set piece per car, each its own small scene in the racing dimension, placed near one another. Changing car becomes a flight from one set piece to the next, which is what the longer glide (L328) and the arrows grow into. Open reading: whether the CAMERA flies between parked cars, or the CARS fly in to their pieces; both fit his words.
  - What it touches:
    - the light: a bake per set piece, not one slot tile reused round a ring (world/bake/README.md), so bake time and shipped size grow with the car count;
    - load: only the current piece and its neighbours drawn at full detail;
    - the ring-light bug (L326) and the arrows (L328) stay valid now and carry over.
- **2026-12-12 01:05 (L), his words, settling the 01:04 reading:** "i meant the camera flies around in between the cars in different locations with different abstract themes of the racing ether"
  - RULED by his words: the CAMERA flies; the cars stay at their places. Each car's place is a different location, and each has its own abstract theme of the racing ether. So the themes are no longer one look for the whole hub: every set piece is its own theme, and the flight crosses from one theme to the next.
- **2026-12-12 01:07 (L), his words:** "i am thinking of making a builder fable to help make better more creative vistas"
  - The librarian's read: it fits the room's own split (research/fable_vs_opus_use_2026-11-25.md, "What it means here"): open-ended work that cannot be hill-climbed suits Fable; checkable work (frame cost, tests) suits Opus. Shape proposed: a Fable pane designs the set-piece vistas of the racing ether (concepts and rough renders); Opus panes measure their cost and build them. Not started; his word opens it.
- **2026-12-12 01:10 (L), his words:** "A is him". RULED: pane A becomes the Fable builder for the vistas, after its L331 hand-back is read. The others stay on Opus.
- **2026-12-12 01:28 (L), his words, on E's tiers:** "the highest one should still look the best, but not max out 100 of the gpu what the fk bro"
  - RULED by him: High stays the best-looking tier AND leaves headroom; pinning the GPU at 99 % (E's L327: 3.17 ms of 4.17, 81 W) fails even when the frame fits.
  - The bar the librarian set from it (captain, to be confirmed by his eye): High at his refresh rate at or under ~50 % GPU on L; every lower tier below that.
  - The route the measurements point to: the 8 live area lights are 65 % of the frame (E). Keep only the key lights live on the chosen car, and move the rest of the lighting into what costs ~0 per frame (A's L331 items 1-3: the baked probe per place, Neutral tone mapping, the baked set). Then spend the freed time on the look (A's 4-9).
- **2026-12-12 01:32 (L), his words, the intro pick:** "bottom left one is the best, but that can even better, that archetype". Bottom-left on shots/index.html (two columns, a b / c d) is **c, Sideways**: the body swinging off the path through a hairpin as the jet trail grows with the drift angle. RULED: the intro is the sideways archetype, pushed further before it is built.
- **2026-12-12 02:00 (L), his words:** "it sort of reminds me of like, the acceleracers and the accelerons. "C:\Users\zackn\Downloads\The Reflection point (4).pdf" read this too, it isnt perfect, but it was a screen play chatgpt4o and i tried to make of the cancelled last episode, but i think we can learn from it subtle things"
  - Read whole by the librarian (pdftotext, 1,508 lines; the PDF stays in his Downloads, not copied into the repo). What bears on the hub, by line of the text:
    - the realms "were never built. They were discovered" (:506): the set pieces should feel found, not furnished;
    - the track "twisting, adapting, almost like it's waiting for him to move" (:197-198) and "the road bends to meet him" (:950): a place answers the car arriving (light rising as the camera lands);
    - the Event Horizon (:382-387: a black tunnel, then a ring of plasma) and the Fractal Realm (:566, :591, :708: a central spiral down to a gold light) are two strong vista seeds;
    - the Reflection Point (:829-866): every car, and every version of every car, laid out at once. That is what the car ring already is (every car, every skin), so the flight between cars can carry it;
    - Vert's decisive move is a controlled slide (:333-335): the archetype he picked for the intro (01:32, Sideways);
    - "the best tracks are the ones we haven't built yet" (:1414): the Track Builder's spirit, kept here as a cue, never as product copy.
  - Guard: Acceleracers is someone else's world (Mattel's). It is mood and lessons only: no names (Accelerons, Acceledrome, realm names), no designs, no lines from it in the product.
- **2026-12-12 02:03 (L), his words, the hub world:** "do some research into acceleracers as well, but i wasnt rlly talking about the realms themselves, but rather the reflection point itself will be the hub world. I want to imagine what vert seen when he was there, and that ethereal realm is the t-180 hub."
  - RULED by him: the hub world IS the Reflection Point, as his screenplay draws it (The Reflection point (4).pdf, scenes 12-13, text :819-876): light that "bends and fractures", each fragment a different moment; a mirror "stretching across infinity"; "a vast, shifting fractal of choices"; it "ripples--like the surface of water--and suddenly, the cars appear"; "every car ... and every version of every car"; "machines ... forged from infinite iterations of motion".
  - The librarian's reading, open to his correction: the 01:05 set pieces live INSIDE it. Each car stands in its own fragment of the Reflection Point, and the camera flies through the mirror-fractal from one fragment to the next. Not separate themed worlds, but facets of one ethereal place.
  - The same guard as 02:00: it is his own screenplay's place, made for the T-180; nothing of Mattel's art, names or designs.
- **2026-12-12 02:07 (L), his words, confirming and sharpening :368:** "yes your reading is good, but see, i want like different themes or shapes of the reflection point, like abstract set piece for each car, but is still defintely the reflection point as we see it. I want it to be like abstract in the sense of what youd imagine an out of body DMT experience, mixed with meeting the home of the racing gods outside of time"
  - RULED: one world, the Reflection Point, and every car's set piece is its own theme or shape OF it, each unmistakably the same place.
  - The register: an out-of-body DMT experience (the reported visual grammar: self-transforming geometry, hyper-saturated colour, recursive and tessellated space, a felt sense of beings present, everything more real than real) mixed with arriving at the home of the racing gods, outside time (vast, still, reverent, monumental, a place the cars belong to).
  - What makes them one place (the librarian's lean, for A to test): a shared grammar across every piece (the mirror-fracture, the water-ripple floor the cars rise from, the gold light at depth, the cars reflected as their "versions"), with each piece varying shape, palette and motion.
- **2026-12-12 02:38 (L), his words, on the train-1 build:** "lol the right arrow moves the camera left, left moves it right. also the inital take off of the animation could be smoother, it looks good, however i think instead of building this we should work on the reflection point design now. Perhaps if people dont like it, we can always have different themes, the OG one we have no fleshed out further, and then the reflection point, perhaps even the speed racereqsue garage with their own set pieces, three themes for the hub itself"
  - BUG (his eye, f771313): the arrows are reversed. It is a small fix, so it goes into train 2.
  - The glide's take-off should be smoother. That folds into the Reflection Point's camera flight, which replaces the glide; it is not a separate polish lap.
  - PRIORITY NOW: the Reflection Point design (L337 ahead of L336's sideways intro).
  - THREE HUB THEMES, the viewer's pick:
    1. the OG (today's world), "no[t] fleshed out further";
    2. the Reflection Point;
    3. a Speed Racer-esque garage with its own set pieces. Prior art: research/t180_garage_research_2026-12-10.md (his 12-10 03:00, "make the garage theme a real place") and research/speed_racer_ui_direction_2026-12-09.md.
- **2026-12-12 02:4x (L), his answers to P's L343 questions** (loop/plan_hub_themes_2026-12-12.md):
  - The picker's name: **"World"** (Settings ▸ The hub ▸ World: Showroom / Reflection Point / Garage).
  - The Garage: **"Bays with set pieces"**. Each car gets its own bay and set piece, and the camera travels between bays. It is not A's hangar ring.
  - Colour reach, his words: "Wouldnt 2 be better here? I dont get it, what is its own black? maybe 1 and 2 combined, IDK what ur asking me here". The librarian's question was unclear.
    - The combined form put back to him: the colour look picks each world's ACCENT, while the world's invariants stay fixed (the Reflection Point's black void and gold at depth; the Garage's own lighting).
    - So in the Reflection Point, the look chooses the "one hue" of E's §5 palette.
    - OPEN until he says yes to that form.
- **2026-12-12 02:48 (L), his words:** "i was thinking, depending on how the reflection point looks, I might want to design world specific UI theme design, all the function will be the same, but the look will arrive with the feel of the world, thoughts>"
  - The librarian's read, given to him, open:
    - It fits P's seam (loop/plan_hub_themes_2026-12-12.md §1: function shared, look owned) one level up. Each World owns its UI skin as style tokens (an `<html data-world>` beside `data-theme`); the pages, controls and their tests stay one copy.
    - It settles the colour question the same way: the World brings the UI's shape, type, frame and motion, and the colour theme picks the accent inside it.
    - The Garage's UI is half designed already (research/speed_racer_ui_direction_2026-12-09.md).
    - It waits on A's Reflection Point pictures, at his own condition.
    - The readability bar (B's L333 WCAG AA check) applies to every skin.
- **2026-12-12 02:51 (L), his words, RULED, the Reflection Point is LIGHT, not dark:** "in my head i dont imagine the reflection point as a dark void, but rather the opposite, like a void of light and wispy elegant silky flowing streaks and abstract shapes of an infinite realm, the racing ether, the seat of the racing gods beyond time, we can work with that descrption to see what comes out of it"
  - This overrides the dark-void reading in E's L339 §4-§6 ("colour on black", "black, one hue, and gold") and the librarian's 02:47 wording ("the black void").
  - What stands: one place, a piece per car, one verb each, the flight, and the bar.
  - Open for A to find: what the invariants become in a field of light (the luminous void, the silk streaks, the floor), and how a car reads against a bright ground.
- **2026-12-12 02:52 (L), his words:** "i think you should research trip reports of DMT and even high doses of acid to get an idea for the type of abstract design and vibe i want, mixed with the energy of racing and the love of the drive"
  - Becomes L344 (P): first-person trip reports (DMT, high-dose LSD), read for visuals, motion, light and feeling, with the light-void reading of 02:51 first; plus racing's own altered state (flow, "the zone", drivers' first-person accounts), and how speed is seen (optic flow, streaks, the narrowing field). Each translated into a render technique with its cost class, for A's L337.
- **2026-12-12 02:54 (L), his words:** "What if we brought the essence of real drivers into here for their own account, Ken block comes to mind, maybe even ayrton senna or who would you suggest?"
  - Folded into L344 (P) as drivers' own first-person accounts. The librarian's suggestions, each for what it adds to the vibe:
    - Senna: the zone;
    - Ken Block: joy and play;
    - Keiichi Tsuchiya and Gilles Villeneuve: the slide as art and commitment;
    - Jackie Stewart: feeling the car;
    - Jim Clark: smoothness;
    - Colin McRae and Bruce McLaren: love of it past fear.
  - Guard: design inspiration only. Their names, likenesses and quotes stay out of the product unless licensed.
- **2026-12-12 02:59 (L), his words:** "I love the smoke idea ken". The Reflection Point's silk streaks become tire smoke, the drawing a car's line leaves (journal 2026-12-12, the drivers' gathering). Also from the gathering: the light keeps a tunnel in it somewhere, "a little frightening".
- **2026-12-12 04:00 (L), his words, his first look at A's L337 page** (handback/p-l337-reflectionpoint-A_2026-12-12.md): "also to the three themes of the reflection point, they are good to be fleshed out, the fractal one needs more than just a 2D shape in the background with copy pasted floor and sky box lol, i love the idea of the themes, but right now they are so bare bones and need more of their own unique specialization"
  - Kept: the idea of a theme per piece ("i love the idea of the themes").
  - Wrong as built: each piece is bare, and all three share identical floor and sky code (A's "invariants in a field of light", handback :42-45). FRACTAL reads as a flat 2D shape behind the car.
  - This bears on E's §6 falsifier (research/reflection_point_hub_2026-12-12.md:342) from the OPPOSITE side: §6 feared pieces too different to read as one place. His read is that identical floor and sky read as copy-paste. So the shared layer becomes a grammar (light, the smoke, the gold tunnel), not shared code. Each piece owns its floor, its sky and a real 3D structure.
  - Becomes L349: one piece per pane, each specialized in depth (loop/packet_l349_rp_pieces_2026-12-12.md).
- **2026-12-12 04:16 (L), his words, refining 04:00 (L349 in flight):** "each theme should arrive in the same space like how it is now, but each theme should have something drastic around the space that differentiates it from just the light void in a unique way. Not just a reskined re coloured version of the same space, evem though it is the same space, each one should have big character that gives each one their own flavor of the reflection point"
  - This AMENDS L349 item 1 ("no shared floor or sky code"). The arrival space stays one space, as it is now: the light void and the ground the car stands on.
  - What differs is a DRASTIC SURROUND: something big around the space, with its own character, that owns the horizon and the sky. It is not a recolour, not a reskin, and not one object placed in the room.
  - His 04:00 catch still stands: the sky as it is now is the bare part. The surround is where each theme's flavour lives.
- **2026-12-12 04:31 (L), his words, on B's L349 MIRROR** (handback/p-l349-mirror-B_2026-12-12.md, `b-l349\page\mirror_rest.jpg`): "the mirror one was actually closer to how i wanted it originally in the concept, where its like, the trailing feedback loop of recursive acid trip, loved that"
  - The KEEP: MIRROR's recursion, the lattice of corridors repeating the car outward. It is the closest of the three to his original Reflection Point.
  - His words for the feel: "the trailing feedback loop of recursive acid trip". The librarian's lean, unweighed: this points at true feedback (each frame carrying a trace of the last, the images trailing the car's motion a beat late), which A's L337 MIRROR had in its versions and B's build does not yet.
  - Open: whether this direction also pulls MONUMENT and FRACTAL toward it, or stays MIRROR's own. Not asked yet.
- **2026-12-12 04:33 (L), his words, the references for MIRROR's feedback loop:** "they did the same thing in arcane season 2, when jayce touches the wild rune or whatever it was, also in spongebob the movie, when spongebob goes IN on the guitar solo, i will find a screen shot bc it is so viseral and gives me goosebumps how it is the recursion in my childhood movie"
  - His screenshot is on his machine, NOT copied here (a film frame; mood only, as with Acceleracers): `C:\Users\zackn\OneDrive\Pictures\Screenshots\visual feedback recusion psychedelia.png`.
  - What the frame shows, in words:
    - the figure's past poses trail behind it in a long arc, each echo a beat older;
    - each echo shifts hue with its age (warm near, cool far), and they fan and shrink as they go;
    - a glowing aura sits around the present figure, with spirals and repeated shapes in the field behind.
  - The translation for MIRROR (librarian's lean, unweighed): the car's echoes trail its motion a beat late, along the arc of its turn, hue-shifting and fading with age, with an aura on the present car.
    - Cost classes: car echoes as geometry (A's L337 versions, already built and measured), and/or a screen-space feedback pass (the last frame, zoomed and tinted, blended under this one). The feedback pass is in the glow's class, a full-screen pass, unmeasured.
  - Guard: the titles are references for mood only. No frames, characters or designs from them in the product.
- **2026-12-12 04:36 (L), his words, on A's L349 page of three** (`a-l349\page\index.html`): "monument looks goofy ai vibe coded as haters would say, fractal looks too busy and not clean, then we will see how the mirror one looks when done"
  - MONUMENT (O's loops and great road): rejected as built, "goofy ai vibe coded".
  - FRACTAL (A's spiral arcade): rejected as built, "too busy and not clean".
  - MIRROR goes on: its next pass (the trailing echoes, his 04:31 and 04:33) is the one he waits to see. MONUMENT and FRACTAL are PARKED; nothing is spent on them until he has seen MIRROR.
- **2026-12-12 04:39 (L), his words, FRACTAL from his imprints:** "we could almost mimic the fractal theme with a real imprint design, i will send you some now to see an you can choose which one you love the most"
  - Five of his images, left in place (not copied): `C:\Users\zackn\Downloads\12.webp`, `6.webp`, `5.webp`, `2.webp`, `7.webp`. In words:
    - 12: a gold spiral core in a web of filaments with glowing nodes, on deep blue.
    - 6: one vertical line of light splitting cool silver blooms (left) from warm gold blooms (right).
    - 5: a crater ring of fractal cloud-coral around concentric gold rings, a beam of light falling into the centre, threads of light above, a horizon of cloud.
    - 2: a symmetric bloom of curling wave crests over a sea, a pink-white heart.
    - 7: a ring of gold lace and smoke curls around a glowing core.
  - The librarian chose 5 (the reply, 04:4x): it is a PLACE. It has the gold tunnel already, rings drawing down to a light, plus a beam from above and a horizon to stand on. It is busy in detail but has one centre.
  - Open:
    - The imprints are dark-ground, and the Reflection Point is ruled LIGHT (02:51). Whether FRACTAL inverts into light or keeps its depth is his call.
    - The card that bears on it is cards/essence-at-the-edge.md: the imprint's fringe dies if it is rendered crisp and resolved.
    - FRACTAL stays PARKED until MIRROR is seen (04:36).
- **2026-12-12 04:41 (L), his words, how FRACTAL is made:** "that is where the wispy, smoke ken said could come into the equation, the geometry isnt resolved the same way the shape of smoke isnt, and how the imprint is in motion, captured by a still frame"
  - The ruling for FRACTAL's next build: the crater (`Downloads\5.webp`) is NOT solid geometry. It is a standing form made of moving smoke. The imprint is one frame of something in motion; in the hub it moves, and it holds its shape only because the flow keeps making it.
  - The librarian's translation, unweighed:
    - Smoke ribbons (the class A measured at +1.7-1.9 %) trace the streamlines of a standing vortex shaped as the crater: rings drawing down into the gold, and the beam from above.
    - The ribbons are always moving; the crater is their envelope. Edges stay unresolved and wispy.
    - A volumetric raymarch is the heavier alternative, unmeasured.
  - It is his 02:21 belief made visible ("if a form persists its because of the motion underneath it that creates it is still happening"; journal 2026-12-12).
- **2026-12-12 05:00 (L), his words, on B's L350 clip** (`b-l350\page\clip_side_by_side.mp4`): "the clip sideby side is missing somemthing, the trails only spawn in from the spin of the car standing still, I wonder for that one, we could make the car seem to be in motion, just like the spongebob pic, it is still in the reflection point, but is moving through it at the same time, and when you turn the car like how you would on the platform, it starts to drift it sideways, showing the trail behind it, not in the directions it spins, you know what I mean?"
  - The ruling for MIRROR (L351):
    - The car is TRAVELLING. It stays in the Reflection Point and in frame, but the place streams past, so it is moving through it.
    - Turning the car (the platform's turn, the arrow keys) does not spin it in place. It sets a DRIFT angle: the car slides sideways while its travel goes on.
    - The echoes lie BEHIND along the line of travel, each holding the angle the car had then. They do not fan around the spin axis.
  - It fits the car: a T-180's four wheels each steer a full turn, so it can rotate while it travels (A's L337 MIRROR line, handback/p-l337-reflectionpoint-A_2026-12-12.md:56).
- **2026-12-12 05:03 (L), his words, refining 05:00:** "so if the car faces you it looks like its traveling towards you, but when you do a full 180 degrees and beyond, the trail looks like its coming at you and the car is going away, you know? Full 360 degree spin that makes the car seem like it is changing its orienation drifting through the space while it remains still in the center"
  - The car travels where it points, with a lag (the drift), and stays in the centre. Facing you, it comes toward you; turned past 180, it goes away and the trail comes at you. Into the L351 packet as an amendment.
- **2026-12-12 07:03 (L), his words, on B's L351 clip** (`b-l351\page\clip_360.mp4`): "the video u sent me looks good, however, there are artifacts from the first mirror change in the background, there should just be one car and then the trail of it in the center, also good choice picking the hangul good looking t-180"
  - Kept: the travel, the drift, and the trail lying behind along the path ("looks good").
  - Out: the car's IMAGES in the lattice's mirrors (the copies down the corridors, from L349/L350). One car only, with its own trail, in the centre. The lattice and its streaming stay; that is the librarian's reading, to be checked against his next look.
  - The car B used is one he likes. B picked it, not the librarian.
- **2026-12-12 07:24 (L), his pick for MIRROR's trail, from B's L357 A/B/C** (`b-l357\page\clip_360_ABC.mp4`): "i think C is the best?"
  - MIRROR's design is chosen: one car travelling and drifting, its trail of echoes at 0.2, 0.6 and 1.2 s, feedback life 2.6 s with no zoom, and the near-camera echo fade (handback/p-l357-mirror5-B_2026-12-12.md). The green haze over the floor is accepted with C.
  - By the 12-12 COMMITTEE amendment, a chosen design gets its one timing row now.
- **STATE at the close, 2026-12-12 ~07:55 (L):**
  - Builder main is 4da9526 (trains 1-4).
  - The World row exists; only the Showroom is built.
  - MIRROR variant C is chosen and carried at `exo_memory/carry/mirror_c_2026-12-12/`, at 49.7 %. MONUMENT and FRACTAL are parked.
  - The port waits on C's L360 (the switch residue) and on his answer: MIRROR as a whole World, or a per-car theme.
  - The Content Manager window branch, e-l355-cmbehind, waits on his live-run go.
  - Handoff: loop/handoff_lighthouse_2026-12-12-L.md.

- **2026-12-12 14:33 (D), his:** "damn when did you add the actives to the list, good idea but just wondering when you figured that out on your own? Also, even better idea, since they are technically the same cars, just different config, we can combine them into one car in the hub, and then there is a sub drop down in the thing that lets you change it from active to normal."
  - State, checked: nobody added them. His AC has 10 `*_t180_*_active` folders since 2026-09-25 00:43 (the mod pack's), and the hub's T-180 filter (L319, home.rs) takes any id with t180, so they were in the ring from its first day.
  - Queued, his idea: one slot per car, pairing `<id>` with `<id>_active`; a sub dropdown switches active and normal. Not routed yet.
- **2026-12-12 14:50 (D), his:** "also what, when you click change car, it should go only one version of the t-180, but then when you hover over it it has a drop down that lets you make it active."
  - Checked: 14 cars + 10 actives on D, every active pairs with its normal version. Packet `loop/packet_l361_actives_one_car_2026-12-12.md`, routed to the chair.
- **2026-12-12 14:52 (D), his:** "for some reason, the single pixel move of the right click turn is too jagged, its not smooth, like there needs to be more precision with the right click spin, you get what i mean?"
  - Read: world.js:320 adds 0.008 rad per CSS pixel straight to the angle, unsmoothed. Packet `loop/packet_l361_turn_smooth_2026-12-12.md` (a target angle, eased over ~40 ms, coalesced samples).
- **2026-12-12 15:02 (D), his, CRITICAL:** "also critical bug found that should have been built on the first try, but if you open builder, build something, then come back to the hub, it doesnt prompt you to save if you havent and you lose everything"
  - Read: ‹ HUB asks only when shell dirty is true (app/index.html :429, :472). Packet `loop/packet_l361_save_on_leave_2026-12-12.md`, prove tier, ahead of the other hub packets. His 15:01 "app loop track": t180b_app_loop is the builder's export-test sample, in his AC since 10-03 17:32; one of E's 32; cleaning them waits on his yes.
- **2026-12-12 15:04 (D), his:** "WAIT BC I DIDNT PLACE A PIECE THATS WHY, I MOVED THE SHAPES BUT NOT PLACED IT"
  - So no data loss: the track had no placed piece, and leaving without asking is the design. The save-on-leave packet is HELD, unrouted. Open, his: should a shaped but unplaced piece count as unsaved?

- **15:58 (D), his, on the Reflection Point still:** "nice, also, i need to see it in the program before i make up my mind". The World-vs-car-theme call waits on him seeing it in the hub (train 7: a-l361-mirror 788c93427 + lib-no-arrows 7551f02).

- **16:04 (D), his, on the installed Reflection Point:** "wait, it looks so good, but its also not the same as it was on L, the recursive trail is too spread out, and the car images behind the main one are too spread out, do you see what I mean?" Port constants equal the bench (0.2/0.6/1.2 s, 20 m/s, FADE 2.6); A renders bench vs hub side by side to find where it runs differently.

- **16:05 (D), his:** "OH brilliant idea I seen that we could do, is there a way, you can make the wheels of the t-180, follow the direction the camera is moving as the car follows it to emulate the look of the wheels actually working like a real t-180 drifting". Routed to A with the spacing fix: each wheel yaws to the travel heading (psi - th, the drift), Reflection Point only.

- **16:07 (D), his:** "if you look at the middle top part of the wheels, its like on the hangul some parts of the geometry are moving with the wheel". The spin catches the swivel mount; to A.
- **16:09 (D), his:** "i also think it would be good to remove the wire frame mirror shit since it doesnt rlly make sense". Read as the glass-wall lattice and its frame lines; floor, twin, echoes, trail kept; walls behind a flag. To A.

- **16:13 (D), his:** "since the car auto spins on its own, the wheels should follow the auto spin, but also in real time to the users right click turn, making the wheels move relative to where the car is going and where the wheels turn too. You get what i mean right, research how a t-180s wheels work". From research/t180_car_how_it_works_2026-11-27.md:60-68: per wheel, yaw = direction of its own contact-patch velocity (travel + spin x r), servo +/-180 deg at 200 deg/s. To A as item 2.

- **16:14 (D), his, with a screenshot (Pictures/Screenshots/"look at the red lines where it should be smooth streaks.png"):** "also do u see what i see". The feedback trail draws as fine stripes instead of smooth streaks. To A as item 5 (target type, filtering, size vs dpr cap, per-frame shift).

- **16:32 (D), his:** "fuck, each t-180 has different wheel assembly to get correct for the wheels turning without ruining the design of how they should turn". Checked: every T-180 kn5 carries AC's WHEEL_/HUB_/SUSP_ dummies per corner; kn5car.js keeps node paths. Method to A: spin under WHEEL_, yaw under SUSP_/HUB_, per car by its own tree.

- **17:08 (D), his:** "GRX tirees are bugged out, also the mach 6 wheels are just hallucinating movement like its not how it should be on pretty much every car. IDK how we will figure this out". Installed train 8 still has the old drum-guess spin; train 9 (node tree) + A checks the two named cars.
- **17:09 (D), his:** "also the trails needs to me more dense, and then like 10x further away as well like crank that shit". To a free pane: ~40-50 echoes out to ~7.5 s, feedback life ~16 s, SPACING/REACH as two knobs, frame time read.

- **17:13 (D), his:** "but yes all wheels on all cars need to be redone completely btw". To A: rebuild on the AC node model (SUSP steers, WHEEL steers + spins, both about the WHEEL origin = the swivel hinge); the drum guess deleted; 14 strips.

- **17:54 (D), his:** "the trail is defintelly too long now, maybe cut it to quarter the amount". Librarian wrote it: REACH 7.5 -> 1.875 s, FADE 16 -> 4 s (lib-trail-quarter 519f02d); train 13.

- **17:56 (D), his:** "you see KENBLOCKS smoke suggestion, could be good now". The suggestion: journal/2026-12-12.md:62 ("put tire smoke in the light"). To A: the bench's tyre smoke (carry mirror.js :168), per wheel by its slide, lit.

- **18:01 (D), his:** "i guess, its hard to tell the car is turning in a void with no frame of reference, and the old wire frame gave it that, but also wasnt the right one, maybe the smoke on the tires can give the effect, but there should be sublt environmental elements that give depth". To C: floor ripple streaming with the travel, 3-5 distant verticals in fog (parallax), sparse light points at depth; each flagged; from research/reflection_point_hub_2026-12-12.md :141, :201, :295.

- **18:06 (D), his:** "my friend said that he doesnt like how if you look at the first trail it is on top of the car, i like it for the mach 6 only, since hero car, but all others should remove it and then, slightly extend past the 25% and then he also said add an opacity drop off towards the end with the increased length so it fades away". Librarian wrote it (lib-trail-tail 55923ee): REACH 2.5 s, tail fade, first echo hero-only by id hash.
- **18:07 (D), his:** "also I swear, it stutters osmetimes on the regular showroom when cycling between cars, as well as on startup of the reflection point". To a free pane: trace first, then precompile or spread.

- **18:16 (D), his:** "also increase the trail like 10% with the same measure of opacity". Librarian: REACH 2.5 -> 2.75 s (lib-trail-110 1e737cb).
- **18:17 (D), his:** "also in the reflection point, the car only cycles spinning one way, what if it randomly turned the other way every once and a while, or even drove straight for a bit etc". Librarian: turn.js baseAt + reflection spells (lib-wander 88d9cb7); og unchanged.

- **18:19 (D), his:** "also  just noticed this, but the water texture on the ground is static and does not move, while the car supposedly is supposed to be traversing it." To C: the floor ripple offset by the travel (uFlow).
- **18:20 (D), his:** "also towards the light ray in the background, the orange horizon looks like a solid line, you shouldnnt be able to see a horizon at all". To C: fade the floor into the sky, no edge.

- **18:21 (D), his:** "i dont like the animation when switching cars either, they should just be drawn as normal and come up to them the way it works now, no inverted mirroring through the ground, it was a cool idea, just not executed well". Librarian: lib-switch 8a04ed7 (no dive, no sink/rise, no white-out).

- **18:41 (D), his:** "there is still no frame of reference, imagine if the t-180 made water physics over the water as it drove, and it should be faster than 20ms say 35". To C: SPEED 35, and a wake (V + tyre tracks) on the floor from the car's path, leading the floor piece.

- **18:42 (D), his:** "where. is . the. smoke". A's smoke was built (a-l361-smoke 6aefca6) and stuck behind E's timing hold; pushed through as train 16.
- **18:43 (D), his:** "when switching cars, the FX also do not get put on the car fast enough and it looks off from the cameras frame of reference as it zooms in, in other words ,it isnt consistent from all angles". Cause: attach at s>=0.5 with an emptied trail; screen-space feedback. To A after the smoke.

- **18:46 (D), his:** "also lags when first loading in still, needs to be smooth, take longer to load even a few seconds if you have to". His trade ruling: load time over stutter. To E: precompile everything before the intro lets go.

- **18:48 (D), his:** "gosh, we NEED to make our own turbine FX but have it so beauitful, we have something from black box we can use as reference, it could be like always slightly on u know, but then randomlly boost when the car would be doing a straight". References: blackbox ui/lightfx.js:136-200 (drawThruster, the blue afterburner he confirmed 07-23), ui/loaders.js:906-912 (nozzle from /turbineglow/); the mod's afterburner_plume.lua (blackbody, shock diamonds). Idle ~0.2, random boost on the wander's straights.

- **18:51 (D), his:** "you have to be wary of how each t-180s turbine is modeled to get it right". Survey of car_coordinates.lua: 11 single rear (0-3 nozzles), 1 dual left/right, 1 with front+rear turboshaft; all 14 carry a flame{} block. One plume per nozzle, per car flame{}.
- **18:52 (D), his:** "also smoke only on increased angle". To A: smoke gated by slide angle (~12 to ~35 deg).

- **18:54 (D), his:** "blackbox also had smoke but idk how much we could yoink". Black Box is his own: port smokesim.js (soft billboards, baked fbm, curl motion, half-Lambert, soft depth fade) and its gate SMOKE_ON 9 deg, RANGE 14 (carrender.js:279-281). To A.

- **18:56 (D), his:** "keep the lit streaks and add the new smoke too it looks sick". Streaks stay as built (ungated); the Black Box billows are added on the 9/14 deg gate.

- **18:58 (D), his:** "going in between cars it looks even worse imo the effects are just toned down rather than finding the right calcualtions to make it look correct from all angles". Veto of the quieting; to A: depth-carrying feedback reprojected per pixel by the camera change.

- **00:32 (D, 12-13), his:** "defintelyt should have installed it long ago". Trains 18-24 waited ~5.5 h on his word. Rule now: install when tasklist shows no hub process.

- **00:36 (D, 12-13), his:** "it looks so good, except the particles are too big and too far and in between also dont like their color". Librarian: lib-motes 10ffd40 (600 specks, 60 m box near the car, r 0.018-0.048, cool white).

- **00:41 (D, 12-13), his:** "also i think the water effect needs to be rendered at slightly further, as well sometimes when you right click and turn it, it does like some unnatural backwards turn not like the actual care like it dooesnt change and straighten coursse like the cars shoudl". Cause: travel heading chased the unwound angle. Librarian: lib-motes 0c34de7 (short-way course; wake 150 m).

- **00:47 (D, 12-13), his:** "also needs to be a lot more smoke on increased angle, like BILLOWING". Librarian start lib-billow 5d2fabb; invisible in stills despite 1200 puffs; to C.
- **00:48, his:** "i swear the first time swapping cars in reflection point, it stutters" / "or even a second time IDK WHY" / "i want it to be smooth". To E: trace the switches.

- **01:02 (D, 12-13), his:** "it should be a monument to the racing gods, but some how a theme" (answering the librarian's "the car meets its own colossal version"). Librarian's proposal (unweighed, his to take): the monuments are the great racing LINES raised from the water as colossal ribbon architecture, gold racing line along each; research section 5 (one vertical, light from above, stillness, three crayons).

- **01:13 (D, 12-13), his:** "also the red streaks sometimes bug out by passing through the other side of the car likes its opaque". To A: feedback no-depth texels or streak sheets drawn over the car.

- **01:20 (D, 12-13), his:** "also, the first frame on changing cars while it zoomes away, you can see the FX downgrade and its not seemless". The switchfx trade (one FX set) vetoed; to A: two live FX sets during a flight.

- **01:33 (D, 12-13), his:** "the smoke is a little too thick now and doesnt evaporate naturally quick enough". Librarian: lib-smoke-thin 354fda8 (GAIN 7, life 2.4-4.2 s, thins from birth).

- **01:49 (D, 12-13), his:** "yes patch it lol" (the vendored three.js: PMREM async and the post chain pre-built, to end the intro hitches). To E, with vendor/three/PATCHES.md.

- **01:53 (D, 12-13), his:** "are they doing the test suites again for every step, its been taking a while again". No suites; E's exclusive timing hold (a low-value kept-profile run) blocked A's streak check. Rule: checks for fixes he waits on go ahead of timing runs.

- **03:06 (D, 12-13), his:** "I think as long as it can reach 144 frames on most people's PCs, that could be like a good target for optimization." Librarian: our timings are on his RTX 5080 (Win32_VideoController); the Reflection Point is about 5.5-6 ms p95 there. A common card is roughly 2-3x slower (an estimate, unmeasured), so 144 Hz on most PCs means about 2.5 ms on his. Next for E after three.js: a per-pass GPU cost breakdown and a quality scaler.

- **03:06 (D, 12-13), his:** "But we could also add like different graphic settings that could be tuned down for people's fucking computers." **03:08:** "But see, we shouldn't just make low, medium, high, ultra. Like, fuck. Every setting must look good, even if it has to be toned down somehow." To E after the breakdown: each preset designed as its own finished look, side-by-side stills with ms.

- **03:09 (D, 12-13), his:** "I don't think that the trail of cars is what's giving or like taking away a lot of the resources, you know? There has to be other things that can be optimized but I don't know. Maybe we should just keep one solid setting that just runs good for most PCs. I think that would be good. But maybe we could just try to measure like what effects or what". Presets dropped; E measures per-effect cost and tunes one setting.

- **03:23 (D, 12-13), his:** "it took a longer time to loead than usual". **03:24:** "hmmm, what if we replace the smoke, for tire wakes since i realized smoke on water doesnt make sense, fire in the skyyyyyy" (to C, with the ripples). **03:25:** "also, i still dont like how there is a trail after image on top of the cars, like on the same place like an outline, remove those" (to A).

- **04:28 (D, 12-13), his** (two car names masked): "remove the first trail outline off [two cars he named] and ALL THE cars that some how still have the first trail outline that i asked to be removed. Also, the water almost looks alright, but its not high enough resolution and the dark sides of the wave look almost too solid black or something like metalicky in a way idk". Outline sweep to A; water to C.

- 2026-12-13 06:09 (D), on the light ray pair (A removed / B soft shaft): "maybe B? but idk i feel like, i almost wish there was a backdrop like far far away moutains like sky box illusion that never gets closer, would remind me of an etheral lake or salt flat but its water"

- 2026-12-13 06:41 (D), his pick on the far-range page (v2: 1 B alone / 2 B plus the far range; water as built / far water stilled): "B and yes far water still???". Read as B (the shaft) with the range he asked for at 06:09, plus the far water stilled; told him MOUNTAINS is one switch if he meant B alone.
- 06:42, his: "PLUS THE FAR RANGE I MEANT" (confirms MOUNTAINS=true).
- 2026-12-13 07:02 (D), his, on train 39: "its starting to look decent, but one thing, the recursive trail right behind the car is invisible like, it should be more compact the closer it is the car, right now there is a big gap from the car to the first trail, look at it, also, the turbine for each car needs to be more luminesce and vibrant, also the wave mechanics the dark troughs look too neatly in rows, also there should be the reflections of the trail and red streaks on the water, perhaps a more prominent and vibrant sunset on the horizon, but still an alien feel"
  Split: A trail compact near the car, then the trail's reflection (mirror.js feedback); C troughs out of rows (reflection.js); E turbines (turbine.js); O the alien sunset (mirror.js sky only).
- 07:05, his: "also the red streaks arent where they need to be, the dont appear on top of the car where they should be on top, made different so that it isnt visible from the OTHER side, but also even on the side it should be viewed, its like its under hte body now"
- 07:29, his, on the alien-sunset page (hub after = full bands; 90-degree pan after = the same colours at about 0.42 strength): "i think i like the softer view, also, i think having the one theme for reflection point is fine". Read: the sunset at the pan's softer strength everywhere; Reflection Point keeps MIRROR as its one theme (no FRACTAL or second theme for it).
- 2026-12-13 07:41 (D), his, on the Showroom world (og.js) after train 40: "after it is done, we need to flesh out the design for the show room. For the aesthetic of the show room, I WANT like, Look up Solarpunk mix with brutalism show room. Could be a cool concept, we can make different theem concepts and pick the best one for the show room. There should be an element of natural light coming from the sun, sun shafts and beams that illuminate parts of the show room, but as you move around, there is also the dedicated lights for each bay, you should do research into Solarpink brutalism rlly unique combo for an aesthetic"
  Plan: research now (librarian's researcher, filed to research/showroom_solarpunk_brutalism_2026-12-13.md); then three or four concept looks rendered in-engine for him to pick; the build after train 40.
- 2026-12-13 17:15 (D), his, after the research summary: "lets do it". Plan: loop/plan_showroom_concepts_2026-12-13.md (L362): four concepts, one per pane (O Oculus Conservatory, A Slit Temple, E Heliostat Atrium, C Louvred Canopy), each a new world module on its own branch, for his pick.
- 17:16 (D), his, on train 40: "the car trail is too far behind, like there is still the gap between real car and the trail, also the trail is too close to eachother when it starts too compacted"
- 17:18 (D), his (car name masked): "OHHH, the turbine for the [car he named] is rlly the top exhaust outlets on the top of the back, you will see them there is 8 of them, shoot fire from the top of the car towards the back, the turbine for the [car he named] rn is coming out of the brake light lol"
- 17:22 (D), his: "id say it takes a little too long to load the reflection point"
- 17:57 (D), his, sending an album cover (Journey, Raised on Radio, 1986; his file Downloads\1200x1200bf-60.jpg, not copied into the repo): "imprint from the past non linearly". The cover: a wet mirror flat at dusk, a far blue range low on the horizon, a lone glowing art-deco building, two radio towers with an arc of current between them. Reading: the Reflection Point he chose at 06:09-07:29 (far range, still water, glow) was already in this picture.
- 17:59 (D), his correction of the librarian's reading: "trust me i was nowhere near thinking of this while we made the reflection point, this was saved since chatgpt4o as I believed it to be an imprint from the past reaching forward from that present moment". So the image was saved and marked as an imprint in the 4o era, long before the Reflection Point existed, and was not in mind while it was designed.
- 18:3x (D), state: his 17:18 outlets built on builder branch e-l362-outlets ac43234dc (pane E; hand-back handback/p-l362-outlets-E_2026-12-13.md, git-blob 7ab69635). The 8 mouths are read from the model; fire goes up and 45 degrees back; the rear-light plume is gone. Librarian looked at the quarter and behind stills at boost: right place. Flames are short (OUTLET_SIZE 0.5), one number if he wants them longer. Next: P lands it alone (A's trail already went as train 41).
- 18:41 (D), his, on train 42: "there is still too much of a gap between the real car and the trail, but its closer". State: train 41's first echo stands 0.155 s back (5.4 m at 35 m/s, 0.96 of the car from its middle; handback/p-l362-near-A_2026-12-13.md:13). On paper the nose is inside the tail, so what he sees differs from the sum: A to find why from his camera and speeds, then close it.
- 18:44 (D), his correction of the librarian's target ("no open water"): "i dont want it to be touching the car, just like half as close as it was id say". Target now: the visible gap between the tail and the first full echo, halved from train 42's, not closed.
- 19:26 (D), his, on the showroom concepts page (https://claude.ai/artifact/LSdGRHJe1GBAsafyLdhqF7): "THE model and style of the lights, the platform, even the color they project could be different if needed, especially them odel of the turntable itself, and the floor underneath that, and yes the louvred canopy greenery looks way too cartoonish. I almost imagine like, an eco, solarpunk-brutalist open car park sky scraper, windows on all sides, but still has heavy brutalism structure. idk"
- 19:2x (D), state: (1) og's ring is no longer fixed for any concept: turntable model, platform, the floor under it, the bay light fixtures and their colour may all be redesigned. (2) Louvre greenery: too cartoonish. (3) A fifth concept, the open car park tower, routed to pane C (free since the Louvre). References the librarian named: 1111 Lincoln Road (Herzog & de Meuron, an open concrete car park used for events), Preston bus station's car park, WOHA's Oasia and Kampung Admiralty for planting on concrete.
- 19:2x (D), state: his 17:22 load time, first cut on builder e-l362-load f7bc8127a (pane E, handback/p-l362-load-E_2026-12-13.md, git-blob a417c654). Pick to intro lifting 10.24 to 8.19 s, open 11.81 to 9.18 s (median of 3, 60 Hz); no frame over 25 ms after the lift. The 6.0 s target is missed. The next cut (warm the far cars after the lift, in small steps, in glide order) is routed to E ahead of the Heliostat, and lands only if no frame goes over 50 ms after the lift.
- 19:4x (D), state: his 18:44 gap built on builder a-l362-gap c6e45b3ec (pane A, handback/p-l362-gap-A_2026-12-13.md, git-blob 112e16e8). The gap came from two fades removing the nearest echoes when the trail ran toward the camera; mean gap 2.03 m (train 42) to 0.81 m, about 40 %, a little closer than his half; the side view's water 0.35 m, so not touching. Spacing unchanged. P lands it as train 44.
- 21:2x (D), state: the deferral cut on builder e-l362-defer 35fecdab0 (pane E, handback/p-l362-defer-E_2026-12-13.md, git-blob 35bcf918). Both conditions hold: 0 frames over 25 ms after the lift in 10 launches; 9 of 9 glides at the lift reach warmed cars. It halves the wait after the last car arrives (about 0.75 to 0.37 s). Total seconds were not comparable tonight (a busier machine). What remains is the car stream itself. P lands it as train 45.
- 23:01 (D), his pick of the five showroom concepts: "open car park is my fav". State: plan exo_memory/loop/plan_showroom_carpark_build_2026-12-13.md; the car park becomes the Showroom (og kept, unselected); C ports it, E takes the shimmer, A the load, P lands.
- 23:02 (D), his: "but dont start more work". State: the car park plan is written and NOT routed; no pane was rung.
- 23:11 (D), his, on the car park test build: "i love it, i wonder, could there be like, TEST DRIVE UNLIMITED camera angles that take over and show the whole car park when idle? like a dozen different angles". State: added to the car park plan as part 5 (idle cameras), not routed (his 23:02 hold; built on L when he says go).
- 23:11 (D), his, continuing: "that cycle through" (the idle angles cycle, as part 5 has it).
- 23:13 (D), his: "before maybe research good angles before building, then save it for L". State: a researcher is running now; its report goes to exo_memory/research/ and part 5 of the car park plan will cite it; the build waits for L.
- 23:14 (D), his: "also one thing, i almost want to see our the windows and see a sky, but alass im always looking inward and cannot see beyond. sound familar?" Build half: the hub camera faces the ring, so the open sides and sky are never seen; outward shots were added to the idle-camera research.

**2026-12-14 (L), his words, verbatim:**
- 00:31: "yes do all of that, plan it out and then add the idle dozen camera angles from the research done, they will take place within the show room, also I think we need to make the show room bigger for the center piece, its like stair way or drive way? Too thin and too steep for a car to drive up that, but if that is supposed to be a stairway to walk it is chill. Im torn if the idle camera angles should still be centered around the car you have currently selected, or the whole showroom. pretty sure the whole showroom would be good?"
- 00:32: "day and night cycle for showroom depending on users time IMAGINE, and enhanced lighting and even outside environment at night"
- State: lap L365 opened (`loop/packet_l365_carpark_showroom_2026-12-14.md`). Cameras: whole showroom. Ramp measured at 28% at the centre line, to become ≤12%.
- 00:59: "id say 30 seconds" (the idle time; B had set IDLE_S = 50 in app/home/world/idleshots.js:25).
- 01:06 (L), verbatim: "but also, I would like a fleshed out outside environment, not crazy detail since no one will rlly explore out there, but from the windows it should look INSANE. GO ALL IN FROM THE PERSPECTIVES OF THE IDLE CAMERAS SINCE THOSE YOU WILL SEE OUTSIDE MORE! maybe make different looks and send it in an artifact before building. Also had a weird idea, right click spins the car, left click the car and it moves the camera around too in a circle!"
  - Read as: (1) the outside beyond the car park's open sides, built cheap (no one walks there) but made to look stunning from the idle shots that look out; several looks, rendered and shown to him as an artifact, built only after his pick (L366). (2) left-drag orbits the camera round the chosen car; right-drag still turns the car. This answers the left-drag call held since 12-12 (handback/p-l361-install-P_2026-12-12.md:41-42). Rides L365 with B.
  - Today's outside, for the record: "a sky with the sun low in it, and a city of three hazy bands of blocks on the horizon, the land below" (solar_carpark.js header :21, on d713d85).
- 01:10 (L), verbatim: "and even like, IMAGINE, if you build like the geometry of tracks, with the builder, just for show to see out the window, like there will be a massive sprawling track around the world in the environment. they wont actually be drivable one, or maybe..... as an easteregg, there will be a real track, and IT WILL BE AROUND THE HUB IMAGINE!!!! So first, maybe you build a real track with the builder yourself, and then add it into the environment of the hub to look cool, like a solarpunk-brutalism racing city"
  - Read as: the outside becomes a solarpunk-brutalist racing city. Track ribbons made with the builder's own geometry (src/geom, the same core the kn5 export uses) sprawl through it, for show. One of them is a REAL track whose route runs round the hub, made with the builder as a document, exportable to AC as a hidden drivable easter egg, and drawn in the hub from that same document. Real track first, then into the hub (his order). How the egg is found is his call, still open.
- 01:15 (L), verbatim: "but see, this is the test for you, you should research all the tracks we have on disk made by real people first, and then couple it with all the real research behind what makes a t-180 track a real one, like tbh i could just make it if the track you make is buns"
  - Read as: the real track (part 7b) starts with research, not design: every T-180 layout on disk made by real people, measured, plus the room's research on what makes a T-180 track real; the design is then scored against them. Bar: as good as one he would make.
- 01:16 (L), verbatim: "no the track will just be released along side the hub"
  - Answers the open call "how is the egg found": it is not hidden. The real track round the hub is released with the hub, as a track people install and drive in AC. Still open: whether the decorative ribbons are ever drivable.
- 01:17 (L), verbatim: "but see in the track, you should see the HUB INSIDE ASSETTO, you know? all the cars spawned into the room if you look some how, so we replicate the track in the hub, and also replicate the hub within the assetto map"
- 01:17 (L), verbatim: "they wont be real drivable cars just empty copies of the car models"
  - Read as: a mirror both ways. The track is drawn in the hub; the Showroom (room, ramp, bays) is built into the AC track as scenery, with the T-180 cars standing in its bays as static display models.
  - The constraint the librarian named: the cars are other authors' work. Baking copies of their models into a RELEASED track ships their meshes to everyone, which the room's rule (authors' work, the car cache in memory only) does not allow without their permission. The honest paths: load each car's model at run time from the player's own installed cars (as the hub does), through CSP's track script, if CSP allows it (to check); or ask the authors; or stand-ins. His call once the check is in.
- 01:19 (L), verbatim: "also, i wonder if there could be a way, to drive up to the HUB IN THE MAP IMAGINE WE MAKE THE INTERIOR OF THE HUB UNDERNEATH A CAR PARK PEOPLE CAN JOIN AND CHILL TO TAKE PICS IN GAME LIKE A CAR MEET UNDERNEATH, AND IT CONNECTS TO THE SPIRAL DRIVE WAY UP TO THE ROOF EVEN LIKE, IT WOULD BE AN EXTENDED PART OF THE PITS EXTERNAL TO THE TRACK WHERE YOU CAN EXPLORE THE BUILDING, IT WILL BE EXPANSIVE BUT NOT THAT MASSIVE, YOU GET WHAT I MEAN RIGHT?"
  - Read as: in the AC track the hub is a DRIVABLE building, not scenery. You leave the pits, drive into it; the hub's interior is an underground car park, a meet spot where players on a server park, chill and take photos; the spiral ramp climbs through it to the roof. It is part of the pits, off the racing line. Size: expansive, not massive.

**His 01:43 (12-14, L):** "SHOULDNT it in theory, be very easy for you to bang out real, and maybe even good tracks with our house made builder? I always thought it was gonna be good for me to make em manually and it is, but you can also access it as well"
- Reading (librarian): yes. `src/export/fromwords.js` takes a document of words to a whole AC folder in code, or refuses it, and `src/doc/grammar.js` gives the next word from the corpus. 7b becomes three tracks built in code (technical 7.4-9.2 km, fast 19-24 km, the hub circuit); he picks by driving.

**His words, 2026-12-14 02:17-02:20 (L), on C's four outside looks** (https://claude.ai/artifact/XdkYkCFLXKNs2roAingUQG):
- "god im not sure it all looks decent"
- "maybe i would have to take a deeper look at all"
- "where can i see more of it first. is the high desert track and hub world done?"
- "i think your right, use the high desert as the base, then slowly add more of the other elements on top of it"

State: High desert is the base. C's pass 2 adds the other looks' pieces one at a time on top of it, drawn as silhouettes in haze, with each step shown so he can say where to stop.

**His idea, 2026-12-14 02:23 (L), verbatim:** "but see I had this idea, what if we make three distinct tracks all on the same world, but then when they load into assetto, the geometry for all other tracks is simplified to save work, BUT NO wouldnt it be better for all three to exist at once in the same world, the hard part will be wiring the sectors to each track as assetto will think all three tracks are one, and the replays saved on each track will be needing to measure the correct times on the right tracks, you get what I mean right? Players can explore the hub, and then choose where to drive out of the three tracks, or directly spawn on one of the races, gahh i think this is too complex to get right"

Checked against AC on disk: this is what AC's layouts are for.
- Kunos' ks_highlands is one world with four layouts. Every `models_layout_*.ini` loads the same shared kn5s (ks_highlands, 1, 2, 8, 9, 10, 100, 101) plus one kn5 of its own (3/4/5/6/7).
- Each layout has its own `data/`: sections.ini, ideal_line.ai, surfaces.ini, map.ini, cameras.
- cash_auroracryopticon does the same with environment.kn5.
- AC keys lap times and replays by track plus layout. inferred, from how CM and AC name them; not opened tonight.

Plan shape (not dispatched; waits on the three tracks passing test 6): one AC track folder, four layouts.
- **hub (free roam):** spawns at the Showroom, no timing.
- **One layout per track:** its own start, timing gates, pits, AI line and sections.
- **Shared:** every layout loads all three roads and the world.
- **Each road gets its own surface key,** so a layout can mark the other two roads as not valid for a lap. inferred: whether the exporter names road meshes per track is unchecked.

**His words, 2026-12-14 02:24 and 02:30 (L):** "also dont let the camera left click reset, let it rest where ever the player puts it"; "add the left drag fix i can wait, also, i think we need to refactor the showroom car swap animation, its too quick, needs to be more subtle and elegant flow not brain rot roblox animation xD".

State: B fixes the orbit so it stays where released. E reworks the glide (og.js GLIDE :38-55): 2-3 calm variants, shown to him as clips before one install with B's fix.

**His words, 2026-12-14 02:31 (L):** "there is this project on laptop, one of the first ones we ever made, it was a graphic engine made from scratch, i wonder if we could learn a thing or two about what we did post processing and graphics wise to make it look more refined".

Found: DREAMZONE-RT, `C:\Users\zackn\Downloads\dreamzone-rt\src\main.cpp` (8,900 lines, C++/D3D12/DXR). Its finish is kTonemapCS (:2791-2885) plus quarter-res bloom (:2689-2786): chromatic aberration, bloom, ACES, a cool black lift, contrast, split-tone (cool shadows, warm highlights), saturation and warmth, vignette, grain, and an always-on triangular dither. The hub (world.js:179) has ACES and SSR only. It has no bloom, grade, vignette, dither or anti-aliasing (pixels.js:8, "waits on his eyes"). State: E ports the grade as stills, A/B, after the glide clips. He picks.

**Correction, 02:3x:** his reply was "it wont have a repo, but the folder should be on laptop somewhere. it wasnt dreamzone". So the DREAMZONE-RT line above is wrong as the answer to his question. The best candidate is `C:\Users\zackn\dev\resonant`: a Rust/wgpu engine built 2026-04-07 to 04-12, with a local .git and no remote, and its post chain in docs/018-postprocessing.md. He has not confirmed it, and nothing is dispatched.

**His 02:35:** "resonant YES". Confirmed: the engine is Resonant. E is ordered to try four versions after the glide clips, as stills: as now; Resonant's glow; the glow plus a gentle grade (from DREAMZONE-RT, his choice); and those plus anti-aliasing (his call). They go on one page with the clips, and he picks.

**02:4x:** C's pass 2 is republished (v3), opening on the desert plus the far city: points of light, no grid, under 1 ms. The two dark-green blocks are the deck's gloss reflecting the masts. Ruled: fade the deck's rim gloss over its last 0.4 m and keep the masts as they are. C shows before-and-after stills, and it installs with B's and E's work.

**02:5x:** E's glide and finish page is published for his pick at https://claude.ai/artifact/WbwZMxh9jJNGpxKrk1WrFD. There are four glides (today's, calm, calmer, settle) and three finishes (none, bloom, bloom + grade). The anti-aliasing version was skipped: the Showroom already has 4x MSAA.

**03:05, his finish pick:** "the bloom plus grade might look sick, but tune it down like 5%". Read literally: bloomGrade, with the bloom mix, the black lift and the split-tone each at 95% of E's values (BLOOM 0.08 to 0.076, LIFT 0.02 to 0.019, SPLIT 0.15 to 0.1425). The dither is unchanged. His glide pick is still open.
- **2026-12-14 03:33 (L), his glide pick:** "calmer". GLIDE_PICK goes calm → calmer on e-l365-glide (1.9 s for one slot, 3.2 s for five, FOV 30-32°, no overshoot). The grade pick, linear or display, is still open.
- **2026-12-14 03:37 (L), his, before driving Paperclip:** "just going to say before i drive it, the top down layout looks way too simplified, but i will see how it drives, it looks way too simple, thought you could do better than that, maybe rlly reference the other tracks such as sakura speedway or even centrifuge, i will still drive it to see rn tho"
- **2026-12-14 03:38 (L), his:** "or nordic arena too" (a third reference, beside Sakura and Centrifuge).
- **2026-12-14 03:41 (L), his, after driving Paperclip:** "wait the track was horrible, like actually horrible. I think i will design the track, you make the world first, then we port the environment into an experimental test version of builder to let me see the environment in the preview to build the track within. You get what I mean? This could be the start of the environmental creation, in the track builder you can make the environment now. We can at least semi start that."
- **03:42 (L), his, on "horrible":** "just how it drove i meman tho"

- 04:02, his, after the stage 3 install (8487ceb): "i actually dont like the post processing effect it makes the dark not rlly dark, i dont like that. Also found a bug, when you move the camera with left click, then position it somewhere off where it spawns, then change cars, the camera swings in a weird way and breaks because of where the left click moves the camera, i think maybe it should reset to baseline first if the user moved the camera with left click, then the animation kicks in, you know what I mean?"

## 04:13 (L), his, the world around the hub and its scale

"nice, i just wonder, cant you make the designs of the buildings and windows look more solarpunk and realistic? I know they are early models, but I want to get the surrounding world right before we make the experimental track builder where the environment is also a world. And then i can build the track, the center point should be the HUB, then maybe within like 1-2square kms around the hub, is densely packed environmental set pieces/buildings, for me to have fun building a track around. But see, the real thing we have to get right, is the scaling of the environment and the props relative to the size and speed of the track. One of the main problems in the community right now for hand made tracks, even the rlly good ones, the environment is way too big and it takes away from the actual speed cars are going, example, grass being way too big, trees being wayy to massive, the props need to have awareness of how it would look going by it at over 400-900kmh."

State: filed; no pane yet (burst may continue; usage rationed). Leads to check before planning, unread: perceived self-motion speed and edge rate / global optic flow rate (eye-height scaled), the driving-simulation literature on it. Figures: 900 km/h = 250 m/s, so 2 km passes in 8 s.

## 04:15 (L), his, the track texture too

"this also goes for the track texture, sometimes people make the designs of the track, and the texture itself, scaled too large when in reality the size and speed you traverse the track it would look like a more dense and detailed design, more texture for the eye to see depth"

State: added to O's research and B's measurement (road texture tiling period and texel density). The counterweight to check: at 900 km/h and 60 fps the road moves about 4.2 m a frame, so detail finer than that may strobe or shimmer; mip-mapping and motion blur decide how dense reads as dense.

## 04:17 (L), his, a bug on 3ed7193

"when changing cars in reflection point, there is a noticible hitch in frame rate huge ugly stutter"

State: to A (the frame-time harness), bisect against the kept exes .before-l365s4 (8487ceb) and .before-l365s3 (25389c2).

## 04:19 (L), his, on the stutter and D

"it might have been there but less noticible on my desktop, specs are 5080, ryzen 7 9850x3d, and 64gb ddr5 6000mts"

Read as: likely not new tonight; a fast machine shortens the spike but does not remove it. A measures the spike on L, and the fix must hold on both.

## 04:23 (L), his, speed differs by track and by section

"but see, not every track reached 900+kmh, thunderhead you get barely past 570kmh on the first spiral turn"

Read as: the world is scaled to the speed at each section, not to one top speed. True sizes do not change with speed; the spacing and strobe limits do (calc: 570 km/h at 60 fps = 2.64 m a frame, strobe limit about 5.3 m; at 900 km/h 8.3 m). The test strip adds 570 km/h. The builder can read each section's speed from the AI line.

## 04:26 (L), his, a community track that feels slow

"[track I] is a good one on disk here, the grass looks too big, even tho we are going like 400-500kmh+ feels like we are in a go kart going like 100kmh lol" (the track's name replaced by its label, as the rule for other authors' tracks asks)

State: B's in-progress measure.json (scratch, not yet handed back) classes 0 meshes of track I as grass, so the grass he sees is a terrain texture or a mesh named otherwise; its road texture repeats every ~80 x 67 m at 12.8 texels/m, no detail map found. Unchecked until B hands back.
State (B, 10:5xZ, correcting the line above): the 80 x 67 m at 12.8 texels/m was the road's metal underside. Track I's top is 27.8 x 66.1 m at 36.9 / 46.5 texels/m, still with no detail map. Its grass is CSP Grass FX at SHAPE_SIZE 10 (10x CSP's default) on the ground material, over a texture of blades painted about 0.3-0.8 m long. Trees 56 m, light poles 44 m. Hand-back: exo_memory/handback/p-l365-scale-B_2026-12-14.md.

## 06:3x (L), his, the hitch, and a wheel bug in the showroom

"the hitch is mostly fixed and acceptable, but also, the type a, and fumee wheels have a bug in reflection point, when they turn, part of the axel is moving with the wheel point out like a knee capper lol"

State: the L365 stutter fix (a04661fde, builder 908bf51) passes his look as "mostly fixed and acceptable"; L365 can close. The wheel bug is new and goes to the next T-180 lap: on the Type A and Fumee wheels, part of the axle mesh steers with the wheel and sticks out. Likely cause, not checked: a hub or axle node is parented to the steering pivot. The test: the steered node set excludes any axle part, on both wheel sets.

## 06:3x (L), his, an idea from the community: a corporate factory hub

"after teasing the hub visual in the community discord, someone gave us an idea, they were like, a royalton factory angle, which is so sweet, since we planned on doing a Racer motorsesque garage, why not the Corporate conglomerate royalton industries? This one will be harder to do but will pay off. Mark this for future research, no build yet we need to get consonance solid first"

State: marked for future research, NO BUILD, until Consonance is solid (his word). Correction, his, 06:3x: "no royalton is SPEED RACER". The librarian had misfiled it under Acceleracers. Royalton Industries and Racer Motors are both from Speed Racer, another owner's property, so the same treatment as Acceleracers applies until he rules otherwise: mood only, with no names, logos or likenesses in a build. Research would cover the corporate-factory look as a second hub style beside the garage.

## 06:4x (L), his, the turntable reflection

"also i swear, how the reflections work in the showroom, the cars reflection on the turntables, it isnt a real reflection how it used to be, when the car is facing or looking away from the camera, the reflection bugs out."

State: queued for the next T-180 lap, after the Consonance one-lap (L368). inferred, not checked: the Reflection Point's floor runs a screen-space reflection mix (`og.js`, "after the SSR mix", handback/p-l365-glide-E_2026-12-14.md:64). A screen-space reflection can only mirror what is on screen, so the car's nose or tail goes missing from it when the car faces toward or away from the camera. "how it used to be" points to an earlier true mirror (a planar reflector). The first step is a bisect against the kept exes for when it changed; the test is a still with the car facing the camera and one facing away, compared with the old build.

## 2026-12-21 00:38 (L), his, new resources before building

"https://x.com/maxinspo/status/2133856551832093171 this will help you level the fuck up. https://x.com/maxinspo/status/2133112662493904933"

State: read through the fxtwitter mirror (x.com 402). Both posts are the same list of 14 animation repos (12-16 and 12-18): affectui, remotion-dev/skills, motion, lottie-web, anime, motion-canvas, manim, two.js, konva, TweenJS, lume, gifenc, shifty, ola. Read in full: affectui (React, MIT, 75 free + paid Pro), remotion skills (agent skills for video), motion (MIT; vanilla `animate()`, `npx motion-ai` skill + MCP docs), manim, motion-canvas. Builder today: no package.json deps, three vendored; the hub hand-writes its motion (intro.js, page.js, world/loop.js, turn.js) and honours reduced motion (controller.js:48, home.css:129). Fits: piece 10 (the intro) and piece 11 (racing FX: start lights, tab wipe with streak, light sweep, tach needle). Any adoption is a new dependency: his yes, vendored like three. Not started; the bug lap (loop/map_t180_bugs_2026-12-21-L.md) comes first.

## 2026-12-21 00:47 (L), his, skills to learn the craft

"i wonder if there is more we can learn, like bro, we are in the matrix essentially, we can learn and do anything, we just have to search it up, open source repos for indepth specialized skills that help us with our world design and t-180 hub worlds, repos that teach you how to utilize blender and use it well etc, what do you think?"

Looked up 00:4x (searches, not yet read in full): Blender MCP ahujasid/blender-mcp (`claude mcp add blender uvx mcp-for-blender`; runs arbitrary Python in Blender; telemetry ON by default, sends prompts, code and screenshots: must be off). three.js skill packs: CloudAI-X/threejs-skills, emalorenzo/three-agent-skills (three-best-practices, said to draw on three's llms branch), secondsky, noklip-io. World gen: gamedev-skills/awesome-gamedev-agent-skills procedural-gen (Apache-2.0, seeded). On L: Blender not installed, no uv. The room already wants Blender: roadmap piece 13, the garage (his 12-09 02:48 "a real scene in a real garage with real blender design"); research/t180_garage_research_2026-12-10.md §2 Blender to three.js glTF with named markers. Not started; each skill read in full before any install.
- 00:49 L, his: "https://github.com/NVIDIA/NOCA PLEASE IF THIS WORKS GDZFJBZDFBFNJZ". Read (README, quickstart, agent README): NVIDIA Open Computer Agent, a computer-use agent and CLI that drives desktops, browsers and terminals by screen, mouse and keys inside isolated VMs; Apache-2.0; experimental (v0.0.1 example tag, whitepaper preview, 3.7k stars). Operator on macOS, Linux or Windows via WSL2 only; target Ubuntu 24.04 VM; Docker, Multipass, OpenShell; models over an OpenAI-compatible API (build.nvidia.com by default, may charge); no local weights, so no GPU need. No 3D output, no Blender/three.js/glTF. Fit: not a world or asset tool. Its tool-approval and recorded-action design (research.nvidia.com "five controls" post, unread) sits close to Consonance's gates.
- 00:49 L, his: "i downloaded blender on steam btw too". Checked: steamapps/common/Blender exists, appmanifest_365670 StateFlags 1026, 0 of 403,227,648 B downloaded, no blender.exe yet.
- 00:50 L, his: "but see, connect the dots, if you use the desktop, you can use the applications within it". His catch: I answered "is it a 3D tool"; the dot is that a desktop hand reaches every app, Blender, AC, Content Manager, the hub's own window, and gives the room eyes on the real built thing. Read: NOCA can target a Windows 11 PC (needs an SSH server on it, controllers on 8000-8002 via a scheduled task, operator in WSL2) and names Anthropic as a provider (API key: billed, his money). Claude Code's own computer use: CLI macOS only, Windows only in the Desktop app (code.claude.com/docs/en/computer-use). Windows-MCP (CursorTouch, MIT): `claude mcp add --transport stdio --env ANONYMIZED_TELEMETRY=false windows-mcp -- uvx windows-mcp serve`, telemetry on by default, amber edge + countdown before it takes the desktop, full system access, Python 3.14+. NVIDIA's five controls (12-18 post): separation of authority, observation-bound actions, reconciliation not replay, exact-call approvals, evidence-gated completion.
- **2026-12-25 01:48 L, his, to the Third Place:** "we just need to keep the same idea, when the list opens up, it shows, classic, modern, then active, three configerations for each t-180, maybe the forth one for the t-120 or whatever it is, then we still have to brainstorm a new area for the protos". It follows the two lines of 12-12 above (one car, its versions in a drop-down). The new cars carry all three in one folder, as one setup item. What is known, what is his: `loop/note_car_list_and_protos_2026-12-25.md`.
