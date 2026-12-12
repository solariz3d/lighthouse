# Plan: the T-180 hub, the whole road from here (librarian, D, 2026-12-09 13:5x; rewritten 14:0x)

Written at his word, 13:54: "going to bed, try use up the rest 8% of usage finishing up the plans for the hub. do you have the plasn".
**Rewritten at his 13:56, "but there was more than that":** the first version was drawn from the last few hours only and left out most
of the brief. This version is read from the WHOLE brief, `briefs/t180_home_launcher.md` (lines 1-250, his words from 12-03 to 12-09),
with each piece citing the brief entry it comes from. The older masters stand: `loop/plan_t180_launcher_2026-12-05.md` (the launcher
plan: §1 the parts, §3 research, §5 his six questions) and `loop/plan_l318_drive_parity_2026-12-09.md` (Drive parity).

SOURCE: what produces the hub is the builder repo (`Downloads/t180-fresh`) with CM underneath; what limits it is his eye, his 11:12
"instant", the budget (8% until Friday afternoon), and the calls only he can make.

## The architecture rules (his, standing over every piece)

- **One program, one window.** The hub is THE program; Build, Paint and Textures are modes inside its window, each entered from the
  hub and left by a HUB control with the same save | discard | cancel ask (brief 02:56, 03:03; app/closer.js:24-25).
- **CM underneath, never overwritten.** An exe that finds AC and its content as CM does; CM still opens normally on its own; T-180 HUB
  shows only T-180 cars and tracks (brief 01:37). Go hands a race.ini to CM (`acmanager://race/config`).
- **CM's structure, for the features we keep.** Its navigation and Quick Drive, down to the AC settings; no career, championships,
  challenges, MORE modes or server list (brief 01:31, 01:42, 01:52, 03:14, 07:04). CSP stays in CM until the mod's next T-180 update
  (01:44).
- **The look.** Structure and UI from the builder (menubar, panels, controls, theme system); the hub's style as a builder skin through
  its token system; DESIGN.md and the design-tokens test govern (brief 02:57, 02:58, 04:43).
- **The world is the window.** The Drive screen's whole background is the 3D world with the car at the centre; the UI is a mode layer
  that swaps while the world stays (brief 07:13, 07:20, 11:09).
- **Instant.** Open, car, skin, theme and rotation with no visible wait, at the display's refresh rate (brief 11:12).

## Where each piece stands

| # | Piece | State | Brief / master |
|---|---|---|---|
| 1 | Hub shell, one window, Build opens at once, "Save before leaving?" | landed on `p-l315-land` da8901b; builder main HELD | 02:39, 02:56, 06:41; landing-P |
| 2 | Settings: AC's settings mirrored (not CSP), the hub's section, online messages and dev apps | done, `e-l318-settings` 0a1a4e1f3 | 01:41, 06:49, 07:16 call 5; settings-E §D707 |
| 3 | Drive screen at T-180 parity (his crossed-out list), centre clear | done, `c-d707-drive` 9cf66bc5d; his yes 13:19 | 06:49-07:04, 11:09, 13:19; drive-C §7 |
| 4 | Launch: race.ini via CM, the T-180 assist lock, fuel and tyre adjustable, tops 36/60 | done, `b-l318-launch` 43fe34290 | 07:06-07:22, 10:25; launch-B §D707 |
| 5 | **Landing 2-4**: merge, full sets, install on D, live read-only checks | **in flight (P)** | landing-P §D707 trial merge |
| 6 | Live run of record + the grip read (F1) | after 5 | 10:25; launchread-O F1 |
| 7 | World, real-time look (motivated light, baked floor, SSR) | prototype done; his "i like the look for now" | 11:09-11:12, 13:19; world-A "real time" |
| 8 | **World: the showroom ring** (N turntables, 18 fixture sets one lit, 0.5 s glide with FOV kick, fling) | **in flight (A)** | 13:42-13:52 |
| 9 | World inside the hub | not started; three.js needs his yes | below |
| 10 | Hub intro covering the preload | queued after 9 | 11:13 |
| 11 | Racing FX: start lights on DRIVE, tab wipe with speed streak, light sweep on a pick, tach needle on load; reduced motion and an off switch | partly in L315 (FX switch exists, `fxOn`); not checked against the list | 01:58 |
| 12 | The T-180 filter: only T-180 cars and tracks; id, tag, export stamp, pin list, plus the geometry test (steep banked road share) | not started; queued after L315 | 01:37, 02:51 |
| 13 | **The garage theme**: one REAL place modelled in Blender, a curated spot per T-180 (named markers `spot_<car id>` plus camera markers), beside the void themes | not started; research owed (NFS Underground 2 car select, Blender → WebGL with markers, free garage assets) | 02:48, 03:00 |
| 14 | Media ▸ Replays: play, **Keep replay** (out of AC's rotating `temp`), category, rating, Drive same car and track, rename, delete, show in Explorer | not started; how CM starts playback not read yet | 03:05 |
| 15 | AI housing: solo grid with N AI, each its own car (launch.rs needs a list `{car, skin, level?}`); "AI driver" place with Install AI car | not started; AI line parked | 03:06; launcher plan P2 |
| 16 | Paint, the livery editor: in the SAME world as the car picker, paint on the 3D car projected onto its texture (no UV unwrapping); per-part finishes via CSP ext_config (gloss, flakes, carbon, colour) | research done (3 files below); build blocked on the art licence | 01:46, 02:54, 03:03; launcher plan §3.3, §3.5 |
| 17 | Textures, the track texture maker, on Photoshop's working model (layers, tools, history, masks, blend modes, adjustment layers) | `src/texmaker/` mostly built; mount owed | 03:03; launcher plan §1 |
| 18 | The apron underside as a canvas: images, details and sculpt, never the catch band | plan only; physics vs visual answered (§3.4) | 12-05 14:00-14:02; launcher plan Q5 |
| 19 | Seamless builder: the builder wears the hub skin so both read as one program | not started | 02:56-02:58 |
| 20 | Install and distribution: one exe, finds AC like CM, CM untouched | open: a release in the builder repo or a new repo | 01:37 |
| 21 | Settings profiles that CM also reads (video, audio, assists `.cmpreset`; controls in AC's savedsetups) | not written yet; read a video `.cmpreset` CM saves before the hub writes one | 01:41 |
| 22 | Multiplayer AI | research only; join links keep working through CM | 03:10-03:17 |
| 23 | Builder main + one batched release | HELD until he has tried 5 installed | 13:19 |

Research already on disk for these: `research/cm_structure_map_2026-12-09.md` (CM's tabs), `research/cm_drive_parity_table_2026-12-09.md`,
`research/cm_settings_map2_2026-12-09.md`, `research/cm_acsettings_map_2026-12-09.md`, `research/livery_cars_measured_2026-12-09.md`,
`research/livery_editors_ux_2026-12-09.md`, `research/livery_pipeline_2026-12-09.md`, `research/launcher_mock_r2/`,
`research/world_proto_2026-12-09/`.

## Small items owed inside landed pieces

- Settings (E step 5): the Python apps' own ini rows; key and button bindings mirrored read-only; a warning on Save while acs.exe runs.
- The round-2 refinements (02:07): bundle the OFL fonts; draw the missing states (CM or AC not found, first run).
- C §3: the preset file download in the real app (inferred only; P's install is the first look).
- At 900×600 the Drive panels cover the car's edges (C's picture 05).
- E dropped the "Your system" reduced-motion line with the old card; it belongs in the hub's Settings section if he wants it.

## The order from here

1. **Tonight, in flight only:** P lands 5, then 6. A builds 8. Nothing new opens (budget).
2. **His look:** the installed hub; the ring preview (the librarian opens it).
3. **9, the world in the hub**, with his yes on three.js: the world under the Drive mode through C's `mount({ world })`; the look-change
   hitch fixed by a material set per look; the car's paint and reflection tuned toward the trace; SSR at half above 1080p; the fling
   on the right button. Then **10, the intro**.
4. **12, the T-180 filter**, and **11, the FX list checked** against his 01:58 (small, can run beside 9).
5. **14, Replays** (his "should be a way to access and save replays", and the lost 12-05 replay is the reason).
6. **13, the garage**: research first (three questions above), then the Blender scene with markers.
7. **16 Paint**, once the licence is answered; it builds on 8 and 13 (the same world).
8. **17 Textures**, **19 the seamless builder**, **15 AI housing** when the AI line resumes, **18 the apron**, **21 profiles**.
9. **20 distribution** and **23 the release**, batched, when he says the hub is ready for players.

## His open calls

1. three.js in the product (step 3).
2. F1, the track state's default, once the grip read is in.
3. The car-art licence for Paint (CC BY-NC-ND; launcher plan Q1).
4. Where the hub ships: the builder repo or a new repo (brief 01:37).
5. The name: "T-180 HUB" is his working name, not final; the research flags "T-180" itself as a name from the film (speed_racer research, "Rights").
6. The launcher plan's other questions: "See it in Assetto", Install AI car without Python, the sculpt's limits.
7. The difficulty slider's two choices; the label glow in four looks.
8. The garage's style: what real place he pictures (his 02:48 "a real scene in a real garage with real blender design").

## Budget

8% of the week left until Friday afternoon (his 13:54). It goes to step 1 only. This file is the queue for when it resets.

## Falsifier

This plan failed if, at the next wake, a seat starts a hub piece from memory rather than from this table and the brief entry it names, or
if a piece marked as his call is built without his word, or if he again has to say "there was more than that".

## Tonight after the release (his 23:20: "work the rest of the night here until usage runs out")

In this order. Each item is its own small lap. Each pane stops clean with "stopped at:" when the budget ends.
1. **Small fixes owed in landed pieces:** E's Saturation slider (step 12 snaps his value); the round-2 states (CM or AC not found, first
   run); the OFL fonts bundled. One pane, check it.
2. **Piece 11, the racing FX against his 01:58 list:** check what L315 shipped against each of the four moments, and build what is missing.
   One pane, check it.
3. **Piece 14, Replays:** first read how CM starts a replay's playback (gro-ove/actools). Then Media ▸ Replays live: list, play, **Keep
   replay**, rename, delete, show in Explorer. One pane, with prove it for Keep and delete (they move and delete his files).
4. **Piece 13, the garage: research only.** NFS Underground 2's car select and other showroom menus; Blender → three.js (glTF) with named
   spot and camera markers; free-licence garage assets. One researcher, to a file.
Not tonight, because each is his call: the standby glow, the car list for the slots, the test-installed tracks, Paint (licence).

## Night, part 2 (librarian, 12-10 01:4x): the first queue is done, and his 23:20 says work until the budget ends

These are the next roadmap pieces that need no call from him, in order. Each is one small lap, and each stops clean on "stopped at:".
1. **Two small owed fixes**, one pane, check it:
   - replays.rs `spot()` refuses a network-share path before it canonicalises (E's `not_remote` from world.rs).
   - The world's bytes: cars that are not chosen load a smaller mip of their 64 MB skins first. The full skin streams in when a car is
     chosen or near. Measure the cold open before and after with P's cold.js. Bar: no visible change on the chosen car.
2. **Piece 21, settings profiles CM also reads**, prove it (stored data):
   - First read a Video `.cmpreset` that CM itself saves. On D, have CM save one only if the folder is empty; otherwise read an existing one.
   - Then Save as profile and Load profile in the hub's Settings for video, audio and assists, written byte-for-byte as CM writes them.
     Controls profiles go to AC's savedsetups.
   - Red first on fixtures. Never overwrite one of his presets without the save | cancel ask.
3. **Piece 17, Textures**: mount `src/texmaker/` as the hub's Textures mode, entered from the hub and left by HUB with the shared leave ask.
   This is the existing maker only; the Photoshop-model work is a later lap. Check it.
Not tonight, because each is his call: the garage (hangar, or a garage with numbered spots), GLTFLoader, the standby glow, the slot list,
the test-installed tracks, Paint (licence), and 0.5.0.

## Next session, first (his 03:41 on 12-10, L; brief t180_home_launcher.md, the 03:40 entry)
1. **The world renders at the user's display resolution.** `app/home/world/world.js`:79 has `PIXEL_RATIO = 1` (CSS pixels); make it the device pixel ratio. Measure the frame time on D, show him. Anti-aliasing (`antialias: false` at :201, no pass) ONLY if his eyes say it still needs it after this.

## The roadmap page (artifact)
- https://claude.ai/artifact/SvvsoW2HVaXkYumuJoUb5a, published 12-12 00:3x L at his "bring back that one artifact for the t-180 hub that shows our road map". No earlier roadmap artifact was found in the account listing, so it was rebuilt from this file plus handoff_t180_hub_2026-12-11-D-for-L.md. Source: scratchpad hub_roadmap.html; republish to the same URL when a piece moves.
