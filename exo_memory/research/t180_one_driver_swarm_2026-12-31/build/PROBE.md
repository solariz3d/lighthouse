# PROBE: yes, the car's script loads a table of 145 MB and looks a dozen moves up in 0.035 ms. Load it while the car is being loaded, not while driving

**Use:** `driver/one/t180_load.lua`, `Load.new({ file = ac.readDataFile, read = require('t180_read'), id = .., log = .. }):all()` in the driver's `new()`. Table in pieces of 3 MB in the car's data folder, as SHAPES.md has it. Look-up as t180_read.lua has it (string.byte). No coarser table is needed for time or memory.

## Figures (checked: two openings, our copy of the car standing on Centrifuge's grid, CSP's own LuaJIT 2.1, JIT on, 64 bit)
| ac.readDataFile, pieces of 3 MB | 6 MB, 3 pieces | 27 MB, 9 | 145 MB, 50 |
|---|---|---|---|
| in new(), files never opened before | 32 ms | 100 ms | 1498 ms, one piece alone 518 |
| again, one piece a step | 13 ms | 36 ms | 170 ms, longest piece 5.3 |
| `read.togo` on top | 1.2-1.7 ms | 1.2-1.7 | 1.0-2.1 |
| 12 look-ups `t:at`: middle / 99 in 100 / worst of 1000 steps | 0.034 / 0.11 / 0.41 ms | 0.033 / 0.06 / 0.26 | 0.035 / 0.10 / 0.21 |

- **Does the game stand still?** In new(): no one drives yet, it only makes the loading 1.5 s longer. In a step with files already opened once: longest gap between two steps 8.9 ms, idle has 3.5 to 9.7. **In a step with files never opened: 2356 ms in all, and one file held the game 0.9 s** (second opening). So never load while driving.
- Whole choice, 12 moves x 4 steps with road, car and look-up (stand-in car and road): on 145 MB 0.036 to 0.039 ms in the middle, 99 in 100 0.13 to 0.16, worst 0.89, and that was the very first; later worst 0.74 and 0.51. On the 8.6 MB stand-in: 0.051 / 0.23 / worst 0.91. All 12 in ONE step; under the 1 ms.
- The loader itself, 145 MB, `all()` on files opened before: 186 ms. Real Thunderhead stand-in, 8.6 MB of table: 73 ms.
- Memory: the whole game stood at 2.56 to 2.57 GB before and 2.62 to 2.65 with the 145 MB held, drifting by 0.1 GB by itself. So about the table's own size at the most, no doubling (from outside, the process' private bytes). `collectgarbage('count')` says 0 in the game: useless there.

## The other ways, tried
- `io.load` of one whole file: works, though `io.available()` says false, from the car's own folder: 27 MB 22 ms, 145 MB 81 ms in new(); in a step it holds the game 107 ms.
- `io.loadAsync`: works. 145 MB in 50 pieces: back in 40 ms, longest gap 4.3 ms (files opened before). Whole: 140 ms, gap 38 ms. The only way worth having if a table must ever come while driving; not tried on files never opened.
- `ffi.cast` and `ffi.new` are not there in a car's physics script: no pointers. The lines "MB pointer" in the log are string.byte a second time. Structured memory (`ac.connect`, `ac.StructItem`) is there; not tried, nothing needs it.

## Not done, and weak
- The tables of 6, 27 and 145 MB hold random numbers in the right shape: right for time, not for driving.
- The car stood still, one AI car. Not measured with the driver at work beside it.
- Why the first opening is slow: I think the virus guard looking at new files (inferred). The harness places fresh copies each run, so every drive has it, in new().
- Which file took the 0.9 s is not known: the log has only the longest.
- A missing or cut file: an error with the name in it by reading the code; not tried in the game.
- Not measured: how long the reset of a session takes with the table held.

**Wrong if** a drive's log has a `LOAD|` line with its time after the lights, or a `cost_ms` over 1 in the middle of a lap with 12 moves.

**His folders:** both runs ended by themselves; Documents 359 files and the game's 49,986 the same after each (run.out: SAME twice). Two openings of the three allowed. Game shut.

**Run again** in `C:/consonance-scratch/lib-swarm2-1231/PROBE/`: `node make.js` (car and order 1), `node make2.js` (needs make.js's car), `node dry.js` (outside the game), then the queue line of drive9.go.sh with q1/runs1/work1 (new names, a queue answers an order once). Logs: `runs1/C-1-load/custom_shaders_patch.log`, `runs2/C-2-load/..`, lines `LP|`; memory: mem1.txt, mem2.txt. The built cars (0.8 GB) and the runs' copies of them I removed.
