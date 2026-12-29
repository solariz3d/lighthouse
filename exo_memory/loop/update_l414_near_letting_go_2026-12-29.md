# Update for Echo, L414 near: the patch has calls for letting go, and for making without a stop (librarian, L, 2026-12-29)
The order stands. Read in the patch's own list on L (`extension/internal/lua-sdk/ac_track_script/lib.lua`, the TRACK's list) and on its makers' page.

**Checked**
- `:dispose()`, line 9577: "Dispose any resources associated with this ac.SceneReference and empty it out. Use it if you need to remove a previously created node or a loaded KN5." So letting go is a use its makers meant. That the card and the memory go down is NOT said there: your trial reads it.
- `:createMeshAsync(...)`, line 9725, same words as `createMesh` with a callback at the end: made beside the picture and not in it. For the large squares that cost 3 ms.
- `:loadKN5Async(...)`, line 9786, for a file a square (your cure 2's second way).
- The patch's own streaming is ON by default here: `extension/config/general.ini`:354, `KN5_STREAMING=1`, for tracks that ask for it. https://docs.acstuff.club/tracks/kn5-streaming, read by a helper today: "it loads nearby meshes live and unloads them when they're far enough."; shadows are cast; `INCLUDE_PHYSICS_MESHES` keeps what is hit loaded. Against it: "no more than 1k" materials; holes after a jump of the camera; lights read off a mesh by name do not work with it; `[SHADER_REPLACEMENT_...]` of a skin ends up in the cache; it goes with "advanced chunkenization". The page says itself that parts may be outdated, and has no word or figure on the card's memory.

**Not known, worth a line in your trial**
- Does memory fall at once after `dispose`, or some seconds later? Read it at once, after 10 s and after a second round of making: a pool that is used again is as good as one given back.
- Do the point lists in the script itself (`getVertices`) go too, or wait for the script's own clearing up?
SOURCES: the lines named above
