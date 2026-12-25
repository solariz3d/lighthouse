# Your own environments in the builder (librarian, L, 2026-12-25 05:16)

**HIS, 05:10:** "wait. make it so, players can upload their own environments, say from blender, so it keeps what we made, but for us there will be the desert since we made one, the empty world, then add environment, sound good?"

**What one will see:** the list as it stands, and a last row, **Add environment**. On his machines: Desert Hub, Empty, Add environment. For everybody else: Empty, Add environment. One picks a file, it gets a row of its own with a picture of itself, and the track is laid in it. What is built already stays as it is.

**CHANGES** `change_l406_desert_is_ours_2026-12-25.md`: the release had no list there. Now everyone has the list; only the Desert Hub row stays behind the mark.

## What stands already
- **The list is data,** one row an environment: `app/core/environments.js` on `b-l406-environments` (36303945). It knows a track whose environment is missing here and says so in a line. `rowsHere` and `choice` are where a user's rows and the last row go in.
- **A reader for Blender's files is in the app:** three's `GLTFLoader`, used by `app/home/world/kit/place.js:51` for our own places. That function takes shapes only and refuses pictures, so a user's file needs its own way in, materials and pictures included.
- **Out to Blender exists:** File, Export for Blender writes the track as a `.glb` (`app/menubar/blenderexport.js`; `CHANGELOG.md:798`). So: track out, world built round it in Blender, world in again. That is the whole circle.
- **The app can find and run the user's Blender** (`src-tauri/src/blender.rs`), so a `.blend` could be taken as it is and turned into a `.glb` by it. **HIS, 05:12: "most creators prob use blender".** So this comes right after the .glb works, not some day: pick the `.blend`, and the app does the rest. A `.blend` can carry scripts: run it with them off.
- App data has a place for it already: `environments.json` lies there.

## Read outside
- Blender writes `.glb` from File, Export, glTF 2.0; pictures go in as PNG or JPEG, others are converted (search summary of https://docs.blender.org/manual/en/latest/addons/scene_gltf2.html). Metres and Y up are glTF's own rule as I know it: not found in tonight's search, so try one file.
- Race Track Builder wants a separate packing tool before one's own models go in (one forum reply of 2016, https://steamcommunity.com/app/388980/discussions/0/343785380903133127). One file, picked once, would be easier than that.

## The pieces
1. **The row and the file.** Pick a `.glb`; it is copied into the app's data folder under a name of its own, never read from where it lay; a row with name and picture; rename and remove (remove asks, and tells how many saved tracks lie in it if that can be known).
2. **The world itself.** Shapes, materials and pictures as Blender gave them, under the builder's sun. Click the ground to begin a track: a ray against his shapes, quick on a big file.
3. **The track remembers it** by name and by the file's sha, so a changed file is noticed. Not here: the line that exists already.
4. **Plain words when it will be heavy:** triangles and picture memory counted at the door, and a warning before it is slow, not a refusal.

**A file from somebody else is not to be trusted:** `.glb` only, everything inside the one file, no address in it is ever fetched, a size limit, and a broken file leaves the builder as it was with a line that says why.

**Nothing is sent anywhere.** "Upload" here is from one's own disk into one's own builder. Sharing is giving a friend the file.

**Not in the first step, and he is told so: Assetto.** The export writes the track and not the world round it. Taking an environment along is the same work as our desert needs (`research/assetto_big_map_by_patch_2026-12-24.md`); do it once, for both.

**When:** not in tonight's build. The list is Bravo's and Bravo has the south rim; begin when a hand is free, tonight or on D.

**Wrong if** someone with a simple Blender scene cannot get it in without reading a manual; or a bad file breaks the builder; or a track opens on other ground than it was drawn on; or the Desert Hub row shows on somebody else's machine.

## Added 05:20: whole worlds, or pieces?
**HIS, 05:12:** "but idk if they make the whole world, or just pieces, i have no clue"

Looked up; **nothing found says which is more common.** Both exist:
- One scene: the Assetto tools for Blender are made round one track folder with one `.blend` and one export (https://extensions.blender.org/add-ons/ac-tools/, search summary).
- Pieces: ready-made kits, such as Kenney's Racing Kit, CC0, with glTF files (https://opengameart.org/content/racing-kit, search summary); several files with one frame in one track is normal in Assetto (`handback/p-d493-A_2026-10-27.md` section 1).

**So build it so that it does not matter: an environment is a list of pieces, each with a place, a turn and a size. A whole world is one piece at zero.** Step 1 takes one file and lays it at zero, but the data is that list from the first day. Step 2: more files into the same environment, or into Empty, set down with the mouse, moved, turned, copied. It is also what his own track in the desert will want, when supports and a start area are set beside it.

**Wrong if** a second piece needs a new file format; or somebody with five loose props has to go back to Blender to put them together.
