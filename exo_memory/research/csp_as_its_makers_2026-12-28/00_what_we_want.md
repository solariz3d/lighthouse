# What we want in Assetto, and what a kit of our own can do about it (librarian, L, 2026-12-28)
**HIS, 04:16:** "since we are making our own CSP apps, they can come installed when you download the exe release, and help with everything we need to do, but some how cant with vanilla assetto. Lets research everything we cant do now but want to do but CSP could allow it with our own app infrastructure to do things". **04:17:** "understand how it works just as good as the damn devs bro".

Four readers' pages under this one: `01_inside.md`, `02_scripts_and_rights.md`, `03_drawing_and_sound.md`, `04_cars_and_together.md`. All of it is READ in the patch's files and its makers' pages; **nothing was run in the game.** "Sure" below means a shipped script does it or the call is described for it; "try" means one small run decides.
Installed: patch 0.3.1, build 4302. Previews 67 and 76 of 0.3.2 have faults: do not judge the map on them (01, "Traps").

## The kit: four parts, one download
| part | goes to | does | switched on by |
|---|---|---|---|
| map with its script | `content/tracks/<id>` | ground, lights, weather of the place, sound | the map |
| app | `apps/lua/<Name>` | T-180 HUB: menu, found places, later features, files | itself; asleep elsewhere, the map wakes it (`ac.setAppOpen`) |
| mode | `extension/lua/new-modes/<id>` | races, starts and ends, ghosts, other car without a reload | the hub, by one line in race.ini |
| car's own script | in the car | steering, wheels, jets | the car |
Those four need no change to a player's settings. A loading screen, camera or filter of ours for ALL tracks does: ask first, keep the old value (02, "What our installer must do"). Physics rights are two locks in the map's `surfaces.ini`, six lines (02, "Physics rights").

## His wants, one by one
| want | answer | how | first small try |
|---|---|---|---|
| go to any place from a menu; stations as stops; no two cars on one spot | **sure** alone; online not confirmed for an app | app + map: `setCarPosition`, all cars' places readable | the menu with five places |
| a place's name as you find it | **sure** | app or map script | with the menu |
| all of it from inside the game, in one app, T-180 HUB; the hub sleeps meanwhile (his, 04:35; no live link wanted) | **sure** | the app in the game's own bar; `loop/idea_eco_stores_and_spawn_menu_2026-12-27.md`, "Added 2026-12-28". Another track or car is a full reload | with the menu |
| our desert floor and ripples in the game | **try**, likely | formula drawn into pictures for the land's own material; keeps shadows, headlights, rain (03 §1 A) | one square of land, beside the old one |
| rest of the hub's looks: worn edges, beams, marble, lit rooms, lamps that flicker | **sure** for most | own pixel shader on a mesh; lamps by a condition fed from the script | one lamp |
| lights over the desert, and light that bends | lights **sure**; bend **try**, with a solid way behind it | full-screen pass over a copy of the picture; else our own weather style (03) | one stone, bend on and off, ms on both machines |
| the same moment for everybody online | **sure** | shared seed and clock, no messages (04 §4) | with the lights |
| sound that belongs to a place, a film on the drive-in's screen | **sure** | 3D sound; video on a mesh | - |
| sand that rips up, seen by the driver behind | **try**, last on the list | `loop/idea_sand_that_rips_up_2026-12-28.md` | - |
| frames | **sure**: small things left out of mirrors, reflections and far shadows by settings alone | 01, first find | on and off, with the game's own performance report |
| the real T-180 as an opponent | **not known**: our no was on patch 0.2.11 | `ac.addCosmicTorque` from the car's script | one standing car, one wheel: does it turn |
| a race with friends and no server | two players **sure** (a shipped mode does it); more is ours to build | mode, cars placed by script | after the opponent |
| ghosts you can touch, runs stored as cars, rewind alone | **sure**, called experimental | mode | - |
| his own cars on the hall's tables | **sure** by the pages (D942 holds the try) | script loads the car's model | - |
| film flights and shots in the game | **sure**, from app or mode only | `ac.grabCamera` | - |

## What stays shut
- Ruts or any shape that moves the game's wheels by looks alone: the wheels roll on the ground the physics holds.
- A new shader named in the map's settings: only the patch's own set. Ours are drawn by script.
- Thousands of copies in one draw by script on 0.3.1. The patch's trees do it, but they bend in the wind.
- Pushing another player's car. Rewind online.
- Another track without a reload.

## My order (a lean, not weighed by a run)
1. **The kit's skeleton with the menu**: surest, seen every time he opens the map, and everything after hangs on it.
2. **The desert floor**: most seen of all looks.
3. **Two short tries, each one opening of the game**: the wheel of the standing opponent, and the bend. They decide the two largest plans.
Frames come by themselves with the timing of the whole map. All after the map and the hub, by the talk first.

## Older pages this corrects
- `loop/rule_hub_goes_into_assetto_2026-12-27.md`: "The game cannot run ours" of our shaders is wrong; mended there.
- `assetto_whole_world_and_deeper_mod_2026-12-26.md`: no row for a mode; an app does more than step 2; `[TREES]` suits stones, not posts, mirrors or panels.
- `assetto_smooth_frames_what_we_know_2026-12-26.md`: blockers refresh every third frame in mirrors and reflections.
- `librarian/2026-12-06.md:886`, "no script route moves an AI slot's own steer joints": true of 0.2.11, not shown for 0.3.1.
- `importRacingLineAsync` is the rain's dry line, not a line for opponents.

## Two files nobody can place
`extension/internal/patch.lua` and `user.lua` on L: scrambled code that calls itself "a small tweak to slightly improve performance". Made 2026-03-02 18:32 (the patch itself 18:24), written again 2026-12-14 03:38, the minute Content Manager was at work. The names are not readable in `dwrite.dll` 0.3.1 nor in the Content Manager copy found on disk, nor in the public source searched. Not run, not touched; what they do is not known.

**Wrong if** the first try of a row marked "sure" fails for a reason one of the four pages already gives.
