# E's carry (L414 near handed on, 2026-12-29)
- **The map's script keeps only near squares:** T-180 `e-l414-paint` de996f56, `src/export/script/shapes.lua`. The script's part on the card: 4.11 GB before, 1.72 to 2.06 after (1.04 is the game); claimed 12.0, now 3.2 to 4.3. Looks the same, as fast. A written world needs that ONE file (laid ready: `_evidence/shapes.lua`).
- **What the game gives back (tried):** a mesh a script makes: all of it. **A buffer a script makes: never,** not by cleaning, not by emptying, not when given to a mesh. So: few buffers, used again, `createMesh(..., false, false)`. Emptying a buffer after `createMeshAsync` took it crashed the game.
- **`loadKN5` keeps the file for good;** dispose gives nothing back.
- **The patch's own streaming holds** (first opening writes its cache, works from the second): the Well 1.72 > 2.18 > 1.83 > 2.28 GB. That is the way for the files' 5.2 GB. **First: `roadside_land.kn5`, the cut rock walls, 520 MB, the heaviest single thing; his own guess, 05:01.** Not tried: holes after a jump, all files at once, frames.
- **Owed:** the desktop's visit of three worlds (`_evidence/desktop.js`), never without his word.
- **Bench `in-assetto`:** the camera now stands still 2.5 s after a stop while memory is read; before, the figure was the next stop's.
- **To play a track's script without the game:** `test/export_shapes_played.test.js` with `T180_WASMOON=C:/consonance-scratch/lua/node_modules/wasmoon`; skipped without it.
