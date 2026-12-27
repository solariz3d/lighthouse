# Map: Assetto closer to the hub: light by night, and the real cars on the tables (librarian, D, 2026-12-26 15:1x)

**HIS, 15:08:** "it also needs to look better, closer to the hub itself, also how the environment reflects bright light at night such as the cars headlights. also i want the real models for the real cars in assetto but they r cheap shells glued to the flloor, same spin and lighting"
**What he will see:** the hub's colours in the game; by night his headlights fall on road, rock and walls as light on those things, with a glint and a glow back; his own real cars turning on the hub's tables under the same lights.
Beside `map_assetto_after_first_drive_2026-12-26.md` (360 a second): nothing here may cost what that wins.

READ FIRST: his words; `research/assetto_smooth_frames_what_we_know_2026-12-26.md`; `note_first_opening_seen_2026-12-26.md`; the picture `C:/consonance-scratch/a-d919-out/visit/look-night/pictures/lamps.jpg` (our air, trial track).

## 1. Closer to the hub, and the night (goes into D939, Oscar's)
Checked:
- **Bounced light is switched off by our own file:** `ext_config.ini:6`, `BOUNCED_LIGHT_MULT = 0, 0, 0, 0`, from `src/export/look/index.js:95`, where `bounced` is false unless asked for. Two other tracks on this PC have it at 1. Why ours is off is not written there: ask before turning it, it may have been for speed.
- The patch's bounce belongs to its Extra FX and works "only for configured tracks" (`extension/config/extra_fx.ini:102-105`). His Extra FX is on, his local reflections (SSLR) are off. Whether all it needs is on for him: not settled.
- In the night picture sand and road are near white far from any lamp. If the ground is too bright under every light, headlights will burn it too: likely one cause with the noon white (inferred). **So brightness first, then shine, then bounce.**
Find: what strength and sharpness of shine tar, concrete, rock and steel carry in the file against how rough the hub has them. Dry tar gives a broad dull sheen toward a low light, steel and glass a sharp one, sand almost none. Look at photographs of headlights on desert road and rock first.
Judge by his weather as well as ours, with HIS car's headlights on, moving toward a wall, beside the hub's own night. The visit planned for D940 can hold it: one opening of his game, not two.

## 2. The real cars on the tables (new, one hand)
Checked:
- Today's are the hub's plain stand-in, on purpose: `src/export/worldhall.js:5`, the player's cars are never written into a file. **That rule stands.**
- **The game can do it without copying anything:** a track script has `loadKN5`, by a path from the script's folder or the game's root, and copies share what is loaded; also a `filter` for which meshes, `setRotation`, `applySkin`, `setShadows` (`ac_track_script/lib.lua:9558, 9768, 9893, 10195, 9823`). So each player's own installed cars turn there; a car not installed leaves the plain one.
- What the real ones hold, from his folder, in triangles and separate meshes: A 113,482 / 138; B 98,902 / 87; C 120,558 / 80; D 120,686 / 81; E 54,442 / 60; F 44,284 / 53; G 22,936 / 63; H 17,310 / 41; I 11,620 / 23. **All nine: 526 meshes,** near a third of a busy view's draws. No light versions beside them.
So shells: the outside only. Cockpit, engine, wires, rivets, the inside of wheels left out by the filter; shown only near the hub, the plain one from afar; no shadow of small parts.
- The file name in the car's folder is not to be guessed for others' cars: which mesh is outside is chosen by size and place, not by a list of one author's names.
Not known: whether the filter takes many names; whether a loaded car keeps its paint's shader and answers the hall's lamps; whether the script's turning is even at 360. Try ONE car first, on the trial track.
"Same spin and lighting": table speed, direction and the car's height from the hub's own code, not by eye. They stand on the table, wheels touching, and are not driven into: what a car hits stays as it is.
A builder's own copy of his cars' shells as a file would be cheaper to draw but holds another author's work: not without his word, and never in the release.

TIER: check it; the export's files prove it. **Wrong if** headlights still bleach the road or leave it flat; or a table shows a stand-in for a car he has installed; or the hub's frame in the game is dearer than the win of D940.
