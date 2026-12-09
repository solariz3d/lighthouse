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
