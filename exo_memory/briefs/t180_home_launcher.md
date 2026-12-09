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
