# ASSETTO: the world comes apart in layers for a moment at speed, a sheet on the road, one place far too bright at night (librarian, D, 2026-12-26 23:2x)

**HIS, 23:18, driving 5d33a0ad by night in the Sports-125:** "somethings not right with the map, going rlly fast in the sportsman, its like, i can see a sheet on top of the road like a texture bug or not loading fast enough then the whole world like shifts into layers for a split second displacing but then it all comes back and renders correctly, at pitch black there was this area so bright, i have to get a screen shot of what it is"

## Known
- checked: the card's memory during the drive, 23:18: 15,141 then 15,662 of 16,303 MB, the card at 97 % (`nvidia-smi`). Browser, Discord and Spotify stand on the same card. A line every 3 s goes to `C:/consonance-scratch/lib-from-L-1225/assettofirst/card_2318.csv`.
- checked: the patch (build 4302) has `[ORIGIN_SHIFT]` in `extension/config/graphics_adjustments.ini:145`, no line of his own against it. By its own words it moves the world's zero to stop shaking on large tracks, and has a debug mode: digit keys, 2 for no shift, 4 for 20 m sideways, 5 for very far.
- checked: near and far copies of the land swap by the distance to each mesh's own middle, and are written so that both stand for a while (`src/export/worldland.js` `sealed`). A report we read earlier: far versions of LARGE land meshes behaved "unpredictable" (`research/assetto_big_maps_and_baked_light_2026-12-24.md:19`).
- checked: his picture has no smoothing over time and no blur (`ANTIALIASING MODE=DISABLED`, `MOTION_BLUR=0`), so it is no ghost of the frame before.

## Three causes, none proven. They tell themselves apart
1. **The origin moves, and for a picture or more the distances are taken from the wrong place:** far copies come up over near ones everywhere at once: a sheet on the road, the whole world in layers, then right again. Fits all he says of it. It would come at the same distances from the start, and in a replay from another camera too. **Try:** the debug mode, key 4 and 5, standing still; then the same way driven with no shift.
2. **The card is full:** pictures and shapes are thrown out and fetched again. It would come where much is new, with a long frame each time, and go away with the browser shut. **Try:** the memory line against the frame times.
3. **Near and far swap late at speed:** only the sheet, by the piece, never the whole world.

**The bright place:** he brings a picture. First thought: a mesh lit as if by day, or a lamp's glow with no fall-off. Oscar's lamps are new in this world.

## What must come out
- The cause shown by making it come and go, then the mend in the exporter, or the one setting named, for a server's players have the patch's own settings too.
- The world under 12 GB on the card with nothing lost to the eye: say what takes the most first.
- His replay, if he saves one, is the first thing to open (`Documents/Assetto Corsa/replay`), read only.
TIER: prove it — seen at once: no; cheap to undo: yes
**Wrong if** he drives flat out for three minutes and the world jumps once.

## Added 23:21
- **Two replays of the drive are kept:** `C:/consonance-scratch/lib-from-L-1225/assettofirst/replay_2319/` (copied out of the game's temp folder, by their names 23:19:14 and 23:19:51). Not opened: whether the moment is in them is not known.
- The game is closed since about 23:20 and the card back at 1,194 MB. **He does not drive again until our work is at rest** (his, 23:20), so the machine is free for this.
