# Update, L416, Alpha: why L-6 never left the grid (librarian, L, 12-30 02:4x)

My slip, not the idea: the block asked `own.told` before it was ever set, so the question went on to the game's `car`, which throws at a name it does not know. Every step ended there, with no line in the log. `told` is a `local` now (three lines: its declaration, the question, the setting). Outside the game: the old lines give "no member named told", the new ones keep the place right while the picture stands still (`C:/consonance-scratch/lib-s125/live_test.lua`, by `luarun.ps1`).
The mended lines: `C:/consonance-scratch/l416-game/cars/l_d416_live/data/t180_driver.lua`, from "Where this car is" to `end)(car)`, and `car.refresh()` in `Opponent:update`. If you have them in the build, take these three with it. It races as `L-8-live-grid`, after your A-7. Commit when it holds.
SOURCES: C:/consonance-scratch/l416-game/runs/L-6-live-grid/custom_shaders_patch.log · C:/consonance-scratch/lib-s125/live_test.lua
