# CSP scripts: every kind, what each may do, how ours gets installed and switched on (2026-12-28)

READ = I opened the page or file today. OWN = my reasoning. BIN = a name seen in the text inside the installed `dwrite.dll`, so it exists, but its exact behaviour is not documented.
**Nothing was run in the game.** Installed: 0.3.1, build 4302. Source keys are at the end; `sdk/` is `extension/internal/lua-sdk/`.

## What this lets us do that we did not know
1. **A script can restart the game on another track, and in our mode, without the player leaving.** CSP's own P2P mode does it: `ac.restartAssettoCorsa('[RACE]\nTRACK=…\nCONFIG_TRACK=…\n__CM_CUSTOM_MODE=p2p-1v1,…')` (READ `lua/new-modes/p2p-1v1/impl_steam.lua:477`). The text is merged into `race.ini` (READ `sdk/ac_apps/lib.lua:15380`).
   - It is a full close and reload, not a seamless change (READ, same lines).
   - **The launcher does the reopening.** The game shuts down and leaves a flag; Content Manager sees `[RESTART] ACTIVE`, clears it and starts the game again (READ [CM] `AcTools/Processes/Game.cs`, the `while` loop in `StartAsync`). If our hub starts `acs.exe` itself, the hub must do this loop (OWN).
   - Changing the CAR this way (`[RACE] MODEL=`, `[CAR_0]`) should work by the same merge, but the example only changes the track (OWN).
2. **A race.ini line starts our mode directly:** `[RACE] __CM_CUSTOM_MODE=<folder name>`, with an optional `,parameter` the mode can read (READ [CM] `NewModeDetails.cs`; `p2p-1v1/manifest.ini`). `[RACE] __START_IMMEDIATELY=1` skips the start menu (READ [L30]).
3. **The desktop hub and the running game can talk live, in three supported ways** (section "Talking"). The hub can hold a WebSocket server and our app connects to it; or the app opens a named pipe the hub calls; or both share a block of memory.
4. **A copied app runs by itself.** With `LAZY = NONE` it loads with the game and its `script.update` runs with no window open (READ [A]). Seen in this machine's own log: apps copied into `apps/lua` were loaded at start (READ `Documents/Assetto Corsa/logs/custom_shaders_patch.log:403-424`).
5. **Our track can open our app.** `ac.setAppOpen(appID)` and `ac.setAppWindowVisible` are in the track script's own list of functions (READ `sdk/ac_track_script/lib.lua:14140-14144`). So the app can be `LAZY = FULL`, cost nothing elsewhere, and be woken only on our map (OWN).
6. **Our track can give our app the physics rights.** `surfaces.ini` takes `ALLOW_APPS = 1` (READ [P]). The comment in the SDK files leaves that line out. Our `t180b_world_look` already has it, with `ALLOW_TRACK_SCRIPTS=1` (READ its `data/surfaces.ini`, last lines).
7. **A mode can hand the player another car already in the session,** without a reload: `physics.setUserControlledCar(carIndex)`, "Available to New Modes only" (READ `sdk/ac_new_modes`, by name). The manifest can add those cars itself: `[OPPONENTS] CAR_0=…, CAR_0_PITS=…` (READ `lua/new-modes/driver-interview/manifest.ini`).
8. **Our mode can bring its own loading picture and progress bar** with no change to the player's settings: `[TWEAKS] LOADING_BACKGROUND=…`, `LOADING_PROGRESS=…` (READ `drift-challenge/manifest.ini`). A fully scripted loading screen is possible, but it is one global switch in the player's settings.

## All kinds of script
"Full" file access: read and write anywhere, start programs, load DLLs, host pipes, use the raw socket library. "Limited": none of those; reads only its own and the track and car folders (READ [N], [S], `sdk/rules.json` `withoutIO`).

| kind | folder and main file | who switches it on | access | physics |
|---|---|---|---|---|
| **App** | `apps/lua/<Name>/<Name>.lua` + `manifest.ini` | itself, by being there; `LAZY` decides when | full | yes, with leave |
| **Track script** | track config `[SCRIPT_...] SCRIPT=x.lua` | the track | limited | yes, with leave |
| **Track display** | track config | the track | limited | own permission line |
| **Online script** | a web address in the server's settings; `extension/lua/online` for development | the server | limited | yes |
| **New mode** | `extension/lua/new-modes/<id>/mode.lua` + `manifest.ini`, `settings.ini`, `description.txt` | the player picks it in Content Manager, or race.ini | full | yes, with leave |
| **Car display / car script** | car's config, `extension/lua/cars` | the car | limited | reads only |
| **Car physics (cphys)** | `script.lua` in the car's `data` | the car, if it has extended physics | limited | its own car, about 333 times a second |
| **Weather style** | `extension/weather/<id>/weather.lua` | setting `weather_fx.ini [BASIC] IMPLEMENTATION` | full | no |
| **Weather controller** | `extension/weather-controllers/<id>` | player, or race.ini `[LIGHTING] __CM_WEATHER_CONTROLLER` | full | no |
| **Picture filter** | `extension/lua/pp-filters/<id>/filter.lua` | setting `graphics_adjustments.ini [SCRIPTABLE_FILTER]` | full | no |
| **Loading screen** | `extension/lua/loading-screen/<id>/splashscreen.lua` | setting `splashscreen.ini [SCRIPT]` | full | no; the race does not exist yet |
| **Chase camera** | `extension/lua/chaser-camera/<id>/camera.lua` | setting `chaser_camera.ini [BASIC]` or `[BASIC_2]` | full | no |
| **Cockpit camera** | `extension/lua/cockpit-camera/<id>/cockpit.lua` | setting `neck.ini [SCRIPT]` | full | no |
| **Gamepad assist** | `extension/lua/joypad-assist/<id>/assist.lua` | setting `gamepad_fx.ini [JOYPAD_ASSIST]` | full | no; shapes the inputs |
| **Mouse steering** | `extension/lua/mouse-steering/<id>/assist.lua` | setting in `general.ini` (`USE_SCRIPT`) | full | no; shapes the inputs |
| **Force feedback** | `extension/lua/ffb-postprocess/<id>/ffb.lua` | setting `ffb_tweaks.ini [POSTPROCESSING_SCRIPT]` | full | no; changes the wheel's force |
| **Fireworks** | `extension/lua/fireworks/<id>/fireworks.lua` | setting `particles_fx.ini [FIREWORKS]` | full | no |
| **Tool** | `extension/lua/tools/<id>/tool.lua` | the player, in Objects Inspector | full | yes, with leave |
| **Background worker** | started by `ac.startBackgroundWorker` | an app, mode, tool or weather script | as listed for its kind: full | no; keeps heavy work off the frame |
| **Physics worker** | started by `physics.startPhysicsWorker` | app, mode, tool, track, online | that of its parent (OWN) | a small part, 333 times a second |

READ: folders and files from the installed `extension/lua`; settings from `extension/config/*.ini`; access from [N] and `rules.json`; function lists compared across all `sdk/*/lib.lua`. "No" for physics means the kind's list holds only the measuring functions.

### The app's manifest, in detail
- `[CORE] LAZY`: `NONE` or 0 (the default) runs from loading to exit; `PARTIAL` or 1 from first opening to exit; `FULL` or 2 only while a window is open (READ [A]).
- `[SIM_CALLBACKS]`, `[RENDER_CALLBACKS]` and `[UI_CALLBACKS] IN_GAME = fn` do not come from a window; the last draws a full-screen display before the windows (READ [A]). They need the script loaded, so use `LAZY = NONE` or wake the app (OWN).
- Waking a sleeping app: `[AWAKE_TRIGGERS] EVENT = '<shared event name>'` (READ `internal/lua-apps/AppShelf/manifest.ini`), `BUTTON` (READ `CspDebug/manifest.ini`), `URL = <pattern>` (READ [L180]).
- `[SERVICE] SCRIPT = Service`, `PERIOD = 12h`: a small script run now and then in the background, though the app is closed (READ AppShelf; [L180p346]).
- Window flags `HIDDEN`, `HIDDEN_ONLINE`, `HIDDEN_OFFLINE`; `[CORE] FLAGS = DISABLED_OFFLINE` keeps the whole app away (READ [A], Mumble's manifest). `DISABLED_ONLINE` also exists (BIN).
- An app copied while the game runs is normally noticed; `ac.noticeNewApp(id)` is there for when it is not (READ `sdk/ac_apps/lib.lua`, by name).
- `[ABOUT] REQUIRED_VERSION = <build number>`: set it. New Lua syntax needs 4368, and **this machine has 4302**, where such scripts fail with a syntax error (READ [J]).

### A mode or track that calls for an app
- A mode's `[TWEAKS] ASSOCIATED_APPS=<app>` opens it if it is not open, and does not save it as opened (READ `rally/manifest.ini:17`; [L24]). Our mode should use this for our app.
- If the app may be missing, `require('shared/utils/appshelf').offer({id, name, reason})` offers a download, but only of apps on CSP's own shelf (READ `rally/mode.lua`; the last part OWN).

## Physics rights, exactly
Two separate locks (READ [P], [E], `sdk/ac_apps/lib.lua:8057-8073`):
1. **Extended physics:** in `surfaces.ini`, `[SURFACE_0] WAV_PITCH=extended-0`. The game without CSP would crash on that value.
2. **Who may use it:** `[_SCRIPTING_PHYSICS]` with `ALLOW_TRACK_SCRIPTS`, `ALLOW_DISPLAY_SCRIPTS`, `ALLOW_NEW_MODE_SCRIPTS`, `ALLOW_TOOLS`, `ALLOW_APPS`, and `ALLOW_TRACK_SCRIPTS_DYNAMIC_OBJECTS` (loose bodies only). All default to 0. The file must be `surfaces.ini`; I found no way by the track's `ext_config`.

`physics.allowed()` is true "if script can affect physics engine. If not, only `physics.raycastTrack()` is available" (READ, by name).

| script | alone | online |
|---|---|---|
| Track script | only with the track's `ALLOW_TRACK_SCRIPTS=1` (READ [P]) | same file, and servers compare it (READ [E]); working online: not confirmed |
| App | in an ordinary offline session even without leave: single car since [L180p346], with AI cars since 0.2.8, "excluding special sessions and new modes" (READ [L28]). Inside a mode: if the manifest says `[RULES] ALLOW_PHYSICS_ALTERATIONS=1` (READ [L25]). Or the track's `ALLOW_APPS=1` (READ [P]) | only the track's leave could give it; not confirmed |
| Mode | the track's `ALLOW_NEW_MODE_SCRIPTS=1` (READ [P]). Shipped modes move the player's car without asking the track (READ `drift-challenge/mode.lua:103`), so the mode seems to have rights of its own (OWN) | the P2P mode looks to the game like an offline session (OWN) |
| Online script | not applicable | yes: CSP's example moves the player's own car, and says others' cars cannot be moved directly (READ [X]) |
| Moving and steering AI cars | apps and modes, no track leave needed, since 0.1.80 (READ [L180p218]) | no: others' cars live on their own machines |

- **For us (OWN):** put all six lines at 1 in our own map's `surfaces.ini`, and `ALLOW_PHYSICS_ALTERATIONS=1` in our mode. Then no case is in doubt. Always ask `physics.allowed()` first and show a plain message if false.
- A mode can force the first lock on any track: `[TWEAKS] FORCE_EXTENDED_PHYSICS=1` (READ `frozen-drive/manifest.ini`).
- Every player online needs the same `surfaces.ini`; a server can also force extended track physics by a flag in its track name (READ [C]).

**What spoils a lap** (READ `sdk/ac_apps/lib.lua:14744-14954`): teleport, setting position, speed or gear, repair, fuel, tyre heat or blankets, penalties, adding force, negative ballast. **What does not:** blowing a tyre, damaging suspension, water heat, restrictor, automatic gears, DRS. Damage does not, repair does. Acting on AI cars offline does not (READ [L30]). A player's option can switch the spoiling off (READ [L30]). For our jumps and boosts, time the lap in our own script, as the author advises (READ [M]).

## Talking
**Script to script**
- `ac.connect{…}`: shared fields, both sides with the same layout; the fast way. "Car scripts can only connect to other car scripts, and track scripts can only connect to other track scripts" (READ `sdk/ac_track_script/lib.lua:6911` and above).
- `ac.broadcastSharedEvent(name, data)` / `ac.onSharedEvent`: messages, tables allowed; can wake a sleeping app. No such limit is written for them, so this is our way from track to app (READ the text, OWN the conclusion).
- `ac.store` / `ac.load`: small values for this session, Python apps too. `ac.storage`: kept on disk under `Documents/Assetto Corsa/cfg/extension/state/lua` (READ, by name).
- `ac.OnlineEvent`: between players. On a plain server: under 175 bytes, 200 ms apart (READ, by name).

**Game and our hub**
| way | who opens it | good for | note |
|---|---|---|---|
| **WebSocket** | the hub listens on 127.0.0.1, the app calls `web.socket(url, …, {encoding='json', reconnect=true})` | both ways, any time; the simplest for a hub made of web parts (OWN) | reconnects by itself; also in the track script's list |
| **Named pipe** | the app: `os.hostNamedPipe{name='x', onMessage=…}`; the hub opens `\\.\pipe\AcTools.CSP.Lua.x` | the hub asks, the game answers | 4-byte length, then text; one answer to each message; slower unless hosted in a background worker |
| **Shared memory** | either: `ac.writeMemoryMappedFile` | numbers every frame | limited scripts may only use names starting `AcTools.CSP.Limited.` (READ [L180]) |
| **Start a program** | `os.runConsoleProcess` | a helper that dies with the game | `assignJob=false` lets it outlive the game |
| **Links** | `os.onURL(pattern, fn)` | catching links opened inside the game only | not a way in from outside |

READ: `sdk/ac_apps/lib.lua:4519-4598, 4475, 6861, 7509-7519, 8053`. A player's setting can block web access for car and track scripts (READ `config/general.ini:20`), so put the hub link in the app, not in the track.
**From the hub into the game:** the hub sends "go to place X", the app teleports the car (needs physics rights), or calls `ac.restartAssettoCorsa` for another track (OWN).

## What only a mode can do
- Own start and own end: `script.prepare` holds the start until it returns true; `ac.endSession(text, success, results)` gives Content Manager a result (READ `sdk/ac_new_modes/lib.lua:16205-16228`).
- `ac.overrideSession` (experimental): session kind, laps, length, grid order, start time. Needs `[CORE] SESSION_AWARE=1` or the script reloads when the session changes.
- `physics.setUserControlledCar`, `ac.disableCar`, `ac.setReplayBasedGhost` (a ghost with effects and, if wished, collisions), `ac.addMainMenuSettings`, `ac.overrideWeatherConditions`. All are in the mode's list and not in the app's (READ, lists compared).
- `[TWEAKS] ALT_ONLINE_CARS=n` adds cars the script drives as if they were remote players: our own way to play together without a server (READ `p2p-1v1/manifest.ini`, `shared/sim/altonline`).
- Rules in the manifest: `BASE_MODE` (PRACTICE, HOTLAP, TRACK_DAY, RACE), `ALLOWED_CARS`, `ALLOWED_TRACKS=<filter> @<text shown>`, `FORCE_WEATHER`, `FORCE_DATETIME`, `IMMEDIATE_START`, `DISABLE_FLAGS`, `HIDE_PITCREW`. The filters are applied by Content Manager only; race.ini goes past them (READ [CM] `QuickDrive_Custom.xaml.cs`; last part OWN).

**Starting it from our hub**
1. A Content Manager link: `acmanager://race/csp?mode=<id>&track=<id>&car=<id>&param=<x>`. In the public source, **without `param` the mode's name is not written and an ordinary race starts** (READ [CM] `ArgumentsHandler.Race.cs`, `ProcessRaceCsp`). So always send one.
2. `acmanager://race/config?configData=<base64 of a whole race.ini>` (READ, same file).
3. Our own race.ini and `acs.exe`; then the restart loop is ours (OWN). The public source may be older than the player's Content Manager.

## A loading screen of our own
- Scripted: yes, it can be shipped as a folder. It stays unused until `[SCRIPT] ENABLED=1, IMPLEMENTATION=<ours>` (READ `config/splashscreen.ini`). The player's own choices are kept in `Documents/Assetto Corsa/cfg/extension/<same name>.ini` (READ: `chaser_camera.ini` there holds `IMPLEMENTATION=t180cam`).
- It then shows for **every** track, so it must look right for others' tracks or copy the plain one. It can hold the start until ready: `loading.hold()`, `loading.ready()`, `loading.proceed()` (READ `sdk/ac_splashscreen/lib.lua`). It cannot ask the race anything: "Most of the functions called will crash" (READ `loading-screen/default/splashscreen.lua:2`).
- Without touching settings: the mode's own picture (point 8), or pictures named `bcrN.jpg` in our track's `ui` folder, used by default (READ `splashscreen.ini`).

## What our installer must do (OWN, from the above)
| piece | copy to | then |
|---|---|---|
| map and its script | `content/tracks/<id>` | nothing |
| app | `apps/lua/<Name>` | nothing |
| mode | `extension/lua/new-modes/<id>` | nothing; Content Manager lists any folder with `mode.lua` (READ `NewRaceModeData.cs`) |
| loading screen, chase camera, filter, force feedback, gamepad assist | `extension/lua/<kind>/<id>` | one setting each in the player's file: **ask first, keep the old value, put it back on uninstall** |

Check CSP's build number in `extension/config/data_manifest.ini` before copying. Do not edit files in `extension/config`; a CSP update may replace them.

## When a script fails
- An ordinary Lua error is shown in the Lua Debug app and the log; the game goes on (READ [J] and `sdk/readme.txt` for the kinds of error; "goes on" OWN).
- A failure inside a CSP function stops that script for the rest of the session. **On our 0.3.1, if it happens in compiled code the game itself goes down**, for example a `ui` call outside drawing (READ `sdk/readme.txt`, point 5). Fixed in 0.3.2 (READ [J], [P67]).
- Slow code in a physics worker spoils the physics for everyone in the session on that machine (READ `physics.startPhysicsWorker` text).
- Online script with `REQUIRED=1` that cannot load: the game closes (READ [S]).
- For us: heavy work in a helper program or worker, never in a DLL ("wouldn't take the entire AC with it if crashed", READ `ac_apps/lib.lua:4508-4516`).

## Against our older file (`assetto_whole_world_and_deeper_mod_2026-12-26.md`)
- Row 3 says an app can do "all of step 2" and "nothing more". An app also has workers, pipes, the restart and full files, none of which a track script has. But it needs its own leave for physics.
- Row 2 says a track script needs "the track's leave" for ground: right, and the exact lines are above.
- The table has no row for a **mode**. It is a separate and stronger step between 3 and 4.

## Not found
- Whether an app or a track script with `ALLOW_…=1` really gets physics on a plain online server.
- The exact rule by which a mode gets physics when the track says nothing.
- Whether `restartAssettoCorsa` can change the car; no shipped script does it.
- What Kunos's own launcher does with the restart flag; whether Content Manager keeps an app switched off after our update.
- Documentation for `ASSOCIATED_APPS`, `[SERVICE]`, `[AWAKE_TRIGGERS]`: only examples and one-line changelog notes.
- Not asked, but seen: `extension/internal/patch.lua` and `user.lua` (written 2026-12-14 03:38, weeks after CSP's own files of 10-29) hold scrambled code. The install list on disk is from CSP 0.2.11, so it cannot settle whose they are. Not run, origin unknown. Worth a look.

## Sources
[A] https://docs.acstuff.club/lua/lua-apps/ · [N] …/lua/important-notes/ · [M] …/lua/small-pieces/ · [J] …/lua/luajit-changes/ · [P] …/tracks/physics/general-extended-physics-options/ (Permissions) · [E] …/tracks/physics/enabling-extended-physics/ · [S] …/servers/server-extra-options/ (Online scripts) · [C] …/servers/csp-only-servers/ · [P67] …/changelogs/csp/0-3-2-67/
Changelogs, https://c1xtz.github.io/csp-logs/ + : [L30] 0-3-0 · [L28] 0-2-8 · [L25] 0-2-5 · [L24] 0-2-4 · [L180] 0-1-80p428 · [L180p346] 0-1-80p346 · [L180p218] 0-1-80p218
[X] https://github.com/ac-custom-shaders-patch/acc-lua-examples `online/admin_with_teleporter` · [CM] https://github.com/gro-ove/actools (Content Manager's public source)
