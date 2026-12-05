# Plan: the T-180 Launcher, a home for T-180s (plan and research only)

The order: the chair's ring of 21:37:47Z (D697, pane A, machine D), his 14:00 item; the librarian's 14:00 and 15:37 entries
(`librarian/2026-12-05.md`). TIER: just do it (paper). **Nothing is built.** The track builder is also paused at his word
(2026-12-05 05:44 L, `briefs/lighthouse_the_room.md`:663), so no part below starts until he lifts that pause and picks it.
The source is `briefs/t180_home_launcher.md`, every line from 13:18 to 14:02. The name is still his ("T-180 Launcher or a name for it").
BASE: room main 299d3af21. The builder is read at `origin/main` ea93c66 (2026-12-03), with `git show`. D's checkout,
`C:\Users\nname\Downloads\t180-fresh`, is at 60c7688, 237 commits behind. It was fetched, not changed.
Labels only: no other author's track or car is named here.

## 0. The recommendation

**One app: the builder's own Tauri binary grows a home window. The launcher is not a second app that wraps the builder.**
- The builder already holds most of what the launcher needs (§2):
  - its five looks and SIGIL;
  - finding AC through Steam;
  - a kn5 reader;
  - a DDS writer and PNG/JPEG decoders;
  - a WebGL preview with AC's own shaders ported;
  - a procedural texture maker;
  - a guarded launch of AC.
- A second app would copy all of it, or ship two binaries that must agree.
- The builder's page cannot run "as is" outside its own binary. Its 40 native commands are registered in the builder's
  `src-tauri/src/lib.rs`, and its one capability is scoped to the window `main` (§2.2).
- **The order of the parts** (his 13:23 order, from the AI-driver packet's "Heard 13:23", extended):
  1. the single screen with "Race the AI";
  2. the builder inside it;
  3. the track texture maker, which mostly exists;
  4. the apron underside;
  5. the livery maker, the largest, behind its licence question;
  6. "Install AI car", when the AI is good.
- **What would change my mind:** if he wants the launcher installable without the builder (a small download for players who only
  race), it should be a separate small app that opens the builder as its own installed program.

## 1. The parts

Every part takes the builder's looks: one `<html data-theme>` and the same `app/themes/*.css` files (§2.1). None is re-invented.

**P1. The home: the single screen** (his 13:23; brief shape item 1).
- **What is on it:** car, track and layout, time, weather, AI count and tier, then Go. Below that, the last results, media
  (replays and screenshots) and content.
- **Where it comes from:** everything is read from files AC already keeps.
  - Car and track `ui/` images and json, from the AC folder the builder already finds through Steam (`src-tauri/src/ac.rs`
    `root_or_find`).
  - Results from `Documents\Assetto Corsa\out\race_out.json`.
  - The replay and screenshot folders.
  - inferred; checked file by file only when P1 is built.
- **Go hands the race to Content Manager**, by its link (§3.1). CM keeps settings, content install, CSP and the online lobby.
- **Paths:** a new `app/home/` beside `app/core/` (its page and its controller, no DOM in the controller, as the builder's panels do,
  `app/README.md` "the seam"), and `src-tauri/src/home.rs` for the native reads. Plus one Tauri window and capability (§2.2).

**P2. Race the AI and Install AI car** (brief item 3).
- **Race the AI:** a preset plus CM's link, his 13:23 order (2) (`loop/packet_t180_ai_driver_on_D_2026-12-03.md`:117). It waits for
  the AI to be good alone and in traffic. That is the AI-driver work now running on L.
- **Install AI car:** the car built on the player's machine from their own installed car plus the room's parts, so none of the
  author's files are redistributed (same packet :109).
  - **Today it needs the author's builder** (`python builder.py`, Python 3.12, a full source checkout) before `assemble.js`
    (`handback/p-d693-p1-B_2026-12-03.md` §4).
  - A player's launcher cannot assume Python. So Install AI car needs either a prebuilt part the author allows, or the author
    shipping the AI in the official car (the packet's long-term form). **Open question 4.**
- **Paths:** the AI-driver repo (private) owns the parts. The launcher only calls its install step.

**P3. The Track Builder inside it** (brief item 2).
- The builder's window opens from the home as it is, as a second window of the same binary (§3.2).
- **One change:** its capability must name the window. Its X must close only itself while the home is open. inferred: Tauri 2
  ends the app when the last window closes, so the builder's `closer.js`, which destroys its own window, already does the right
  thing once a home window exists. To be checked on the first build.
- Its "See it in Assetto" stays as it is (§2.5), or later goes through CM's link like P1's Go. **Open question 3.**

**P4. The track texture maker** (brief item 5).
- **It mostly exists.** `src/texmaker/` is a dependency-free procedural maker: layers, presets (asphalt, lanes, rainbow), and canonical
  text ("a texture is also text").
- `app/texmaker/index.js` is its panel. `app/core/textures.js` uses it for the road's procedural asphalt.
- `src/texture/` does the rest: slots, mapping, PNG/JPEG decode and DDS. Its header says where it mounts: "(proposed)", a "Make…"
  button per texture slot.
- **The part is:** finish that mount, then open the maker from the home on its own, on a track's slots.
- **Paths:** `app/texmaker/`, `app/texture/panel.js`, `src/texmaker/`. No new module.

**P5. The apron underside: sculptable and paintable, with the wheel-catch strip fixed** (his 14:00 and 14:02, and his 12-02 rule
in `briefs/t180_sculpt_even.md`:128).
- **What is physics today** (read in the export's own headers, §3.4):
  - the apron's TOP, which is fixed;
  - the hidden catch;
  - not the underside skin, its join or its side face.
- **So the part is the visual underside only.** It covers the skin (`UNDERSKIN_…`) and the join and side faces (`APRONSIDE_…`):
  - **shape:** depth and a profile per stretch, past today's single `undersideDepthM`;
  - **paint:** a material and texture of their own, through P4's maker or an imported image, mapped on the skin's own uvs.
- **Fixed, never sculpted:**
  - the apron's top (the wheel-catch strip, `<prefix>APRON_…`, physics);
  - the catch (`1ROAD_CATCH_…`, physics, 0.3 m under the road);
  - the pass clearance a road over another needs (`src/validate/passclear.js` reads the underside's depth today).
- **Paths:**
  - `src/export/underskin.js` (`hullDepth`, `rowDepths`), `apron.js` (`hullRun`, `closeWall`) and `edgelay.js` (the one
    composition the export and preview share);
  - the document's fields in `src/core/document.js`, beside `undersideDepthM`;
  - the preview's `app/preview/edgelayer.js`.

**P6. The livery maker** (brief item 4).
- **What it does:** paint on the 3D car, with the paint written into the car's own UV texture. Nobody unfolds anything.
- **The method:** projection painting (§3.3). The mesh is drawn in UV space; each texel tests the brush projected from the view and
  a depth pre-pass from the view, so paint does not go through the body. Then a dilation pass over UV seams.
- **The builder's own WebGL renderer, not three.js.** The builder has no dependency; it has its own WebGL preview with AC's shader
  set ported (`app/preview/aclook.js`, `acshaders.js`). That preview shows the painted car in AC's own look.
- **Reading the car** needs its kn5 meshes, uvs and textures:
  - `src-tauri/src/kn5road.rs` reads kn5 meshes today. It is positions and indices only, read-only, and only for tracks.
  - A car reader is its sibling, also read-only.
- **The output** is an AC skin folder:
  - `content/cars/<car>/skins/<skin>/`, holding the replaced texture by its kn5 name, encoded to DDS by `src/texture/dds.js`;
  - its `ui_skin.json` and preview.
  - inferred from AC's skin practice; to be read against installed skins before the build.
- **The licence** sets what may ship and what may be shared (§3.5). **Open question 1.**
- **Paths:**
  - `app/livery/` (page and controller);
  - `src/livery/` (the UV-space pass and the dilation, pure and testable without GL where possible);
  - `src-tauri/src/kn5car.rs`;
  - DDS from `src/texture/`.

## 2. What the builder already has (read at ea93c66)

1. **Looks.** `app/lib/theme.js`:
   - THEMES are the four melodies' looks;
   - LOOKS adds skyline-night;
   - SIGIL is the base with no `data-theme`;
   - CHOICES: music, the five looks, sigil.
   - The CSS is `app/themes/*.css`, one file per look (five files, 112 to 184 lines each). Their swatches are in
     `app/themes/tex/*.png`.
   - The canvas and GL colours are in `app/lib/tokens.js`.
   - A launcher page is set by the same `applyTheme(doc, look)`, which follows his 13:53 rule.
2. **Its window.** `src-tauri/tauri.conf.json` describes:
   - one window, `main`, which loads `app/index.html`;
   - no Windows frame (`app/titlebar.js`), created hidden and shown once painted;
   - a CSP of `'self'`.
   - `src-tauri/capabilities/default.json` covers `"windows": ["main"]` only.
   - `lib.rs` registers 40 `#[tauri::command]`s, which the page reaches through `withGlobalTauri`.
3. **AC found through Steam,** and remembered (`ac.rs`: the registry's SteamPath, then `libraryfolders.vdf`).
4. **kn5 read and write:**
   - `src/export/kn5write.js` writes;
   - `src-tauri/src/kn5road.rs` reads a track's valid-track meshes, read-only.
5. **"See it in Assetto",** in `ac.rs`. It is built and never run, and OFF by default behind a setting.
   - It starts `acs.exe` with no arguments, after rewriting only `[RACE] TRACK` and `CONFIG_TRACK` in `cfg\race.ini`.
   - race.ini is backed up first and restored byte-exact in a `finally`.
   - There is a 10-minute timeout that kills only the acs.exe it started.
6. **Textures:**
   - `src/texture/` (PNG, JPEG, deflate, DDS, slots, mapping);
   - `src/texmaker/` with its panel `app/texmaker/`.
7. **The edge:**
   - `src/export/apron.js`, `underskin.js` and `catch.js`;
   - `edgelay.js`, shared by the export and the preview;
   - the preview's edge worker (`app/preview/edgejob.js`, `edgerunner.js`, `edgelayer.js`).

## 3. Research answers

### 3.1 How CM is launched and driven

**By its `acmanager://` link, best passed as an argument to CM's exe.**
- **The authority is CM's own source** (gro-ove/actools). No prose documentation of the routes was found on acstuff.ru. Read through a
  research agent's fetches of the raw files, which summarised them; the line numbers are approximate.
- **The scheme:** `acmanager:` (`AcManager.Tools/Helpers/CustomUriSchemeHelper.cs`), written per user under
  `HKCU\Software\Classes\acmanager`. It is not written if the user has turned the registry off, or in development builds.
  - The form is `acmanager://<seg>/<seg>?key=value`, URL-decoded (`CustomUriRequest.cs`).
  - The routes are in `AcManager/Tools/ArgumentsHandler.Commands.cs` `ProcessUriRequest`. They include `race/quick`, `race/config`,
    `race/online`, `race/online/join`, `install`, `replay`, `shared` and `batch`.
- **Two routes start a race:** `AcManager/Tools/ArgumentsHandler.Race.cs`. Each value is read as `<key>Data` (base64), then
  `<key>File` (a path CM reads), then plain `<key>`.
  - **`race/config?configFile=<path>`:** a whole race.ini, the format AC itself reads, passed to `GameWrapper.StartAsync`. **My pick for
    Go.**
    - The builder already writes race.ini sections (`ac.rs`).
    - The launcher would write its own file and leave his `Documents\…\cfg\race.ini` alone. inferred: whether CM then writes the
      Documents copy itself is not confirmed.
  - **`race/quick?presetFile=<path>`:** a Quick Drive preset (`.cmpreset` JSON: `Mode`, `ModeData`, `CarId`, `TrackId`, `WeatherId`,
    from `QuickDrive.xaml.cs`), run with `QuickDrive.RunAsync`.
    - Not confirmed: the fields inside `ModeData` for the layout, the skin, and the AI count and strength. Read a preset CM saves
      before relying on it.
  - Neither route shows a confirmation dialog.
- **Online:** `race/online/join?ip=…&httpPort=…` (plus `password`). This answers the AI-driver packet's "not checked" (:116).
- **The command line:** an argument starting with `acmanager:` goes to the same handler (`AcManager/Tools/ArgumentsHandler.cs`). So
  `"Content Manager.exe" "acmanager://race/config?configFile=…"` should work without the registry entry.
  - Untested.
  - Not confirmed: how an argument reaches a CM that is already running.
- **The race's end:** CM does not tell the caller.
  - The launcher watches `Documents\Assetto Corsa\out\race_out.json` (`AcTools/Utils/AcPaths.cs` `GetResultJsonFilename`).
  - Or it uses CM's own after-race setting `PostCommand` (`SettingsHolder.Drive.cs`), which the user would set.
  - Not confirmed: race_out.json's layout, and whether the URI call returns before the race ends.
- **CM's free (Lite) version against the full one:** not confirmed. No licence check was found in the argument handlers.
- **Before P1 is built, one probe on D settles the unknowns:** start CM with `race/config?configFile=` on a test track, under the AC
  gates (his car in a pit box, the tasklist check, backup and SAME).

### 3.2 Can the builder embed as is?

**No as a page in another app, yes as a window of its own binary.**
- **Why not a page in another app:**
  - Its page depends on its own 40 native commands (§2.2): saving, opening, install, kn5 reads, export staging.
  - Its one capability names the window `main`.
  - Its page owns the whole window: no frame, its own title bar, its own close handler.
  - So an iframe in another app, or the page loaded by a second binary, does not run.
- **What does work: a home window in the same binary.**
  - Add the window `home` to `tauri.conf.json` and give it its own capability. The home's needs are reads, the CM link, and
    showing and focusing `main`.
  - The builder stays `main`, unchanged, except that it is created when the home opens it.
- **The close** (`app/closer.js`): it registers one handler that destroys its own window, and does not exit the app. inferred: with
  the home open, the builder's X returns the player to the home. Checked on the first build.

### 3.3 Projection painting without unwrapping

**Yes. The car's authored UVs are enough. The paint is written into its existing UV texture.**
- **The technique** (the research agent's sources, with secondary ones marked):
  1. Draw the car mesh into a texture-sized target with each vertex placed at its UV (`gl_Position = vec4(uv*2-1, 0, 1)`), passing
     the world position through. Depth test off, both sides drawn, no clear between strokes.
  2. In the fragment shader, project each texel's world position through the view's camera into the brush's image (projective
     texturing, like Blender's Stencil mapping, which projects "from the camera space on the mesh"). Blend where the brush covers it.
  3. **Occlusion:** a depth pre-pass from the view, compared in step 2, so paint lands only on what the player sees. This is
     Blender's "Occlude" option: "only exposed (not hidden by other mesh parts) pixels are affected". Blender manual 4.1,
     texture paint options. The 4.2/4.1 pages were read only in search snippets; docs.blender.org refused the fetch with a 403.
  4. **Seams:** dilate the painted texels a few pixels outward past each UV island. This is Blender's "Seam Bleed", which "extends
     the paint beyond UV island bounds".
- **three.js `DecalGeometry` is not this.** It makes a new mesh and writes nothing into a texture (threejs.org docs). A decal can
  only be a preview of a stamp before it is baked by step 1-2.
- **Pitfalls to plan for:**
  - **Mirrored or overlapping UVs:** paint on one side lands on every face that shares the UV region. Seen in an open demo (Kristian
    Dixon, "Mesh Painting Demo", 2024, a secondary source); no primary fix found. The tool must show it, not hide it: paint
    appears live on both sides in the preview.
  - **Islands under a pixel** cannot be painted.
  - **Detail** is capped by the author's texel density.
- **Open implementations** to read, not to depend on (the builder takes no dependencies):
  - TexturePaint (ceramicSoda, MIT, "in development");
  - three-projected-material (MIT; projects in the material, does not bake).

### 3.4 Is the apron underside physics, or visual only?

**The underside the cars never touch is visual only. The wheel-catch strip is physics. A hidden catch is physics too.**
All three are from the builder's export headers at ea93c66:
- **The underside skin:** `underskin.js` says "THE SKIN IS NOT A PHYSICS SURFACE. Its meshes are named UNDERSKIN_…: no leading digit
  and no 1ROAD prefix, so AC reads them as scenery."
- **The apron:** `apron.js` "WHAT IS PHYSICS. Only the apron's TOP, the surface a wheel rides: named `<the cell's own prefix>APRON_…`
  … The JOIN and the SIDE FACE are SCENERY (`APRONSIDE_…`, no leading digit)."
- **The catch:** `catch.js` names it "`1ROAD_CATCH_…`: the ROAD surface". It sits 0.3 m under the road on the 'loaded' stretches
  by default, and "is not drawn".

**What this means for his 14:02 question.**
- A sculpted underside is never hit by a car. A car that falls past the edge passes through it, as it passes through today's skin.
  So sculpting cannot change how the safety net catches. That is the answer he wanted.
- **The flip side:** a big sculpted shape that a falling car can be seen to pass through looks wrong, though it is harmless.
- **The fence:** the sculpt is kept below the apron's outer row and under the catch's depth. It must also keep the road-over-road
  pass clearance, which `passclear.js` already reads from the underside's depth.
- inferred: AC needs no change for any of this. Mesh names decide physics (`1ROAD…`) or scenery.

### 3.5 The car-art licence (CC BY-NC-ND 4.0) and a livery template

**Not legal advice. This is the licence's text, then a reading.**
- **The text** ([legal code](https://creativecommons.org/licenses/by-nc-nd/4.0/legalcode)):
  - §2(a)(1) allows "produce and reproduce, but not Share, Adapted Material for NonCommercial purposes only".
  - §3: "You do not have permission under this Public License to Share Adapted Material."
  - Adapted Material is material "derived from or based upon the Licensed Material … altered, arranged, transformed, or otherwise
    modified".
- **The FAQ** ([CC FAQ](https://creativecommons.org/faq/)): "The NoDerivatives licenses do not permit remixing except for private
  use". Whether something is an adaptation "depends primarily on the applicable copyright law".
- **The reading, case by case:**
  - **Shipping a template made from the author's textures** (paint areas blanked, a UV wireframe or AO layer): **likely Sharing
    Adapted Material. Not allowed** without the author's permission. Whether a bare UV wireframe reaches copyright is unresolved.
  - **A player painting on their own machine,** from their own installed copy: **likely allowed** (private, non-commercial).
  - **Players sharing a finished livery** built on the author's pixels: **likely not allowed.** A livery file holding only the
    player's own paint, separate from the author's texture, is a grey area.
- **So the plan's default design:**
  - The tool ships nothing of the author's. It reads the player's installed car at run time.
  - It keeps the player's paint as its own layer, composited locally into the skin.
  - Sharing liveries waits for the author's word. **Open question 1.** The clean route is to ask the author.

## 4. Panes, by role

One pane per part. The letters are suggestions, from who did the nearest work; the chair assigns.

| part | role | nearest work |
|---|---|---|
| P1 home + CM link | the app-shell pane: Tauri window, capability, native reads, CM link | the builder's install/launch (`ac.rs`) |
| P2 Race the AI / Install AI car | the car pane (assembly), with the harness pane for the preset | B (`assemble.js`), E (the run harness) |
| P3 builder inside | the app-shell pane, the same one as P1 | — |
| P4 track texture maker | the texture pane: finish the "Make…" mount | the texmaker's author |
| P5 apron underside | the export/geometry pane (`underskin.js`, `apron.js`, `edgelay.js`, `passclear.js`) | A (D680 and D683 apron and underside work) |
| P6 livery maker | the renderer pane (UV-space pass, preview), with a native pane for `kn5car.rs` | P (geometry) or whoever holds `app/preview/` |
| the review | a reader of every just-do-it and check-it diff before a release (his practice rule) | the librarian names one |

**Tiers** (the one doing it may raise one, never lower it):
- **P1 and P3: check it.** A button's action, which a person sees.
- **P4: check it.**
- **P5: prove it.** It is export geometry, and it sits next to the physics.
- **P6: prove it** for the kn5 reader and the skin it writes. The paint UI itself is check it.
- **P2: prove it.** It installs into AC.

## 5. Open questions for him

1. **The livery licence.** Do we ask the car's author before building the livery maker? Their permission would decide whether
   a template may ship and whether players may share liveries. My recommendation: ask first; the private, ship-nothing design
   (§3.5) is the fallback.
2. **One app or two.** Is the launcher the builder's own app grown (my recommendation, §0), or a small separate app for players
   who only race?
3. **"See it in Assetto".** Does it keep launching acs.exe itself, or go through Content Manager like the home's Go?
4. **Install AI car without Python.** Today it needs the author's builder run first. Is the route a prebuilt part the author allows,
   or the author shipping the AI in the official car?
5. **The underside sculpt's limits.** Since a falling car passes through it, should a sculpt be capped in size so that nothing
   large is seen to be passed through?
6. **The name.** ("T-180 Launcher or a name for it", 13:26.)
