# The whole world in Assetto, and how deep a mod of ours can go (web and his installed patch, 2026-12-26)

**HIS, 06:51:** "we could try pieces of the map, but i want to tbh just do the whole one and see what happens. we could be surprised, but make sure to reference and do even more research about assetto and how if we need to, we make a custom CSP app that lets us mod how assetto works completely. black magic type shit optimization"

Adds to, and does not repeat: `assetto_big_map_by_patch_2026-12-24.md`, `t180_v013_against_the_builder_2026-12-25/08_big_map_plan_on_new_csp.md`, `assetto_big_maps_and_baked_light_2026-12-24.md`, `world_into_assetto_2026-12-23.md`.
READ = I opened the page or file today. OWN = my reasoning. **Nothing was run in the game.** Installed on D: patch 0.3.1, build 4302 (READ `extension/config/data_manifest.ini`).

## New today
1. **Cheap copies exist, by way of the trees.** The older pages say "none found for a script". The patch's `[TREES]` draws by "heavy use of instancing" and its author expects "hundreds of thousands of trees with no problem" (READ [T]). A list line takes a place, an angle, a size, a width and a colour for each one (READ [T]). A "tree" is any FBX with one mesh a distance step, two materials if wanted, made into a `.bin` by Content Manager's converter (READ [T]). So mirrors, stones, crop rows, lamp posts, palms and panels could each be one model and a list (OWN).
   - Suggested: 10,000, 6,000 and 3,000 triangles for three steps, and the farthest are flat pictures (READ [T]).
   - Not known: how leaf light looks on steel or stone; a tilt that is not the ground's; a car cannot be assumed to hit them. A mirror that leans needs the lean in the model.
   - The older note had this as "worth one try: small rocks" (`world_into_assetto`, section 3). It is worth more than that: it is the only instancing found.
2. **What usually holds the frame rate is the number of draws, not the card** (the patch's own page, READ [O]: "it's usually draw calls that hold FPS back, not GPU"). Good for us: our merged land is few pieces, and triangles may matter less than our 2 M guess says (OWN).
3. **Hiding behind rock, how it works** (READ [O]): each frame the patch draws a rough blocker model on the processor into a 256 x 256 depth picture and tests the box round every mesh, tree and car against it. Skipped things still cast shadows. Works in mirrors and reflections. One track's blocker file is 50 KB. Blockers must be a little smaller than the rock. "LOD In/Out" work on them. Buttes and canyon walls are the right kind: large and solid.
   - The player must have "Masking culling" on, and it ships off (`08_big_map_plan_on_new_csp.md`, row 5). Boxes and walls need no such switch.
4. **0.3.2, in preview, moves the patch's inside:** `dwrite.dll` becomes "only a thin loader" and the rest sits in `extension/internal/libcsp.dll`; it "hooks into AC using a direct function map" (READ [P76]). Anything of ours that hooked the patch's inside would have broken there.
   Also in 0.3.2: the limit of lamps in a scene goes to 256 to 341 (READ [P67]), and a tool that fits blocker boxes into a building by itself (READ [O], [P67]).

## How deep can our own mod go: four steps, each only if the one before falls short
| step | what it is | can | cannot | cost |
|---|---|---|---|---|
| **1. The track's own settings** | a file in the track folder | streaming, blockers, trees, far versions, materials, lamps, water | our own rules | none; players install nothing |
| **2. A track script** | Lua in the track folder | load and drop pieces near the car, make meshes in the background, draw with our own pixel shader at set moments of the frame, add and remove ground to drive on (with the track's leave) | write files, touch streamed meshes, draw many copies in one call (none found) | ours to write; still nothing to install |
| **3. A Lua app** | `apps/lua/<name>` | all of step 2, files, starting a helper program, loading a DLL (`os.loadDLL`, READ `ac_apps/lib.lua:4516`) | nothing more of the engine by itself | a second folder for every player |
| **4. Our own DLL inside the game** | our own drawing next to the game's | in principle anything: draw the whole world by our own engine in Assetto's picture, with instancing and hiding done on the card | be safe or lasting | see below |

**Step 4, plainly.** It is possible in principle: general tools that hook a DirectX 11 game exist (search result only, SUMMARY; none is made for Assetto's track drawing). Against it:
- The patch's own words on loading a DLL: "wouldn't take the entire AC with it if crashed" is said for a separate program, and of the DLL: "Ideally, don't use this function at all" (READ, same place). A crash of ours is a crash of the game.
- Shadows, mirrors, rain, night lamps and the patch's effects would not know our world unless we rebuilt each of them (OWN).
- It breaks when the patch changes inside, as in 0.3.2.
- Players must trust a DLL from us; whether online servers accept it: not looked up.
- So: last, and only against a measured wall that steps 1 to 3 cannot pass.

**What no step was found to change:** the ground cars drive on is loaded whole from the track's files. A script can add some and take that away again.

## What it says for "just do the whole one"
- **Reasonable, and cheaper than it sounds.** All the land and nine places were written on 12-24 as eighteen files, about 3 GB (`handback/p-d813-size-P_2026-12-24.md`); the land still lies on D (seen today, `C:/consonance-scratch/p-d813-out/land640`). It has never been opened in the game.
- What may stop it at once: a crash or minutes of loading; far versions that do not switch, so that all 36 M land triangles are drawn; a car that shakes far out. Each would be seen in the first run.
- A second lucky point: on 0.3.1 the patch keeps one copy of a repeated picture and mesh by default (`08_big_map_plan_on_new_csp.md`, section 2).

## Not found
A public track that streams. A track that uses `[TREES]` for things that are not plants. Figures for draws or triangles from makers of maps this size. Whether a script may shape its copies in the vertex step: the template it names, `mesh.fx`, is not lying open on D. Two web searches for others' big maps gave only Assetto Corsa EVO's own (its first free-roam map is reported at 70 km², SUMMARY); it is another game.

## Sources
[T] https://docs.acstuff.club/tracks/trees · [O] https://docs.acstuff.club/tracks/occluders · [S] https://docs.acstuff.club/tracks/kn5-streaming · [P67] https://docs.acstuff.club/changelogs/csp/0-3-2-67 · [P76] https://docs.acstuff.club/changelogs/csp/0-3-2-76
On D, under the game's `extension/`: `config/data_manifest.ini`, `internal/lua-sdk/ac_track_script/lib.lua`, `internal/lua-sdk/ac_apps/lib.lua`.
