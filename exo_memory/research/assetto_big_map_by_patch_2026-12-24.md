# A mod that lets Assetto carry our world: what the shader patch already allows (web research, 2026-12-24)

**HIS, 13:27:** "i had an idea, what if we made an app for csp that essentially lets us mod the fuck out of assetto to make it possible, then when you download t-180 hub, all ppl already have csp, then it installs the mod automatically with the hub. i am spit balling here, but maybe we can make some mod that allows for bigger more dense maps, cheating the engine, black magic type AI god shit"
**HIS, 13:29:** "the solar array might be overkill even if it is glorious but we will try make it work"

Read by a helper on the web through a summarising reader; nothing tried in the game. Check exact names against the patch's own files before coding.

**Added 12-25, the open line below is closed.** The cars' author answered him: the new cars run on the newer patch, and both machines have 0.3.1. So built-in streaming can be tried first and our own script comes after it. Read `t180_v013_against_the_builder_2026-12-25.md`, section 6, before anything here. Four corrections to the table: hiding behind rock is `[TRACK_OCCLUDER_BOX_n]`, `WALL_n` or `MESH`, not `[TRACK_OCCLUDERS]`; copies of one model do share memory; a surface a script adds to drive on can be taken away again; a track's own script is named in a `[SCRIPT_...]` section.

## The answer
**His idea holds for what is seen. The patch's newer versions have the main part built in; what is driven on stays loaded whole.**

| wanted | what there is | source |
|---|---|---|
| Load the near parts, drop the far ones | **Built in since patch 0.3.0, called experimental:** `[KN5_STREAMING_...]` in the track's own settings. It keeps prepared pieces on disk and loads the near ones. All mesh definitions still load at the start; about 1,000 materials at most is advised; a jump of the camera can show holes | docs.acstuff.club/tracks/kn5-streaming · c1xtz.github.io/csp-logs/0-3-0.md |
| The same by our own script | `ac.SceneReference:loadKN5Async`, `:dispose`. Whether dispose gives the memory back is not known | acc-lua-sdk, `lib_scene.lua` |
| Our own light and materials | `render.mesh` with our own shader; `:setMaterialProperty`, `:setMaterialTexture`. Drawn that way, shadows and mirrors probably do not come with it (inferred) | acc-lua-sdk, `common/ac_render.lua` |
| Thousands of copies cheaply | **None found for a script.** One call a copy. The patch's own trees do it, for trees only | same · docs.acstuff.club/tracks/trees |
| Hide what stands behind rock | `[TRACK_OCCLUDERS]` | docs.acstuff.club/tracks/occluders |
| Road and walls to drive on | Keep one plain light shape for the whole map loaded. A script can add a surface (`physics.addTrackSurface`), its cost is not known | acc-lua-sdk, `lib_physics.lua` |
| Install | **No app needed:** a track carries settings and a script in its own folder, so the hub installs a track. Exact key for the script: not found. Online, most servers check `surfaces.ini` | acc-lua-sdk, `ac_track_script.lua` |

## What it means here
- checked, 13:32: **his patch is 0.2.11** (`extension/config/data_manifest.ini:15`), the version the patch's own list calls recommended. That list calls 0.3.0 "buggy" and 0.3.1 "latest untested". So built-in streaming is not on his PC. **The patch is not updated without his word;** the cars' update may ask for a version too.
- **HIS, 13:34: the target is the version his cars run on.** "but see, the newer csps dont work with the t-180s currently, unless ohyeah releasses new update that is also on a newer csp, we would have to aim for the version we are on and what the version the t-180 ohyeah repo says to use, i asked him rn in dms will tell u what he says when he gets back to me". The cars' repository names a lowest version only (README: 0.2.8; release v0.10.0: 0.2.9 "mandatory"); nothing on it about 0.3.x. OPEN: the maker's answer, through him.
- So **we build for 0.2.11, and the streaming trial below waits.** On 0.2.11 the way is our own script, if the plain map falls short; which of the script calls above exist in 0.2.11 is read from his installed patch first.
- So the first test (`loop/map_first_assetto_test_2026-12-24.md`) runs on 0.2.11: pieces merged, light far shapes, hidden parts cut. It gives the figures to hold a streaming run against later.
- The mirrors: no cheap copies by script, so blocks merged into one shape each, near ones only by the road, and the flash of the sun by our own shader over the field. First thing to try once the bare land runs.
- No public map was found that streams this way.

## The smallest trial, when he allows the newer patch
One dense map with its driving shape in a file of its own. Streaming off and on, second start each time: load time, memory, card memory, frame time, holes seen on one fixed drive. Only if that falls short, our own script: one tile loaded and dropped 50 times, watching the card's memory.
