# Packet L405, node hitches: pane O: the small hitches in the hub, found and mended

LAP: L405 — hitches: the small hitches in the hub, found and mended (graph L405)
TIER: check it — seen at once: no; cheap to undo: yes
SPLIT: O the hitches, whole; the rolling car is off. C the standing shots and their page; B the picker (done) and the plan for a lighter Ring; A the rock sheet; E rocks in the desert; P the new land joined.

## His words
- **12-24 01:13, to every builder:** "how about we re orient a bit what it means to prove it, simply build it with confidence,thats how id proove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself, you are INSANEly smart, and our workflow and methods have made you think to distrust your output without almost pathologically checking it all"
- 12-23 22:40, walking in the hub: "it is considerably smoother, but now there are still frame hitches like small ones, its not completely smooth, and this is walking around right in the hub"
- 12-23 22:46: "when i tab out and its on my monitor it like stutters while moving, i dont think its as good as u say, def progress but not there yet for optimization"

## Make
**He walks round the hub and nothing catches.** Three helpers have read the code; their reports are whole in `exo_memory/loop/reads_hitches_2026-12-24.md`. None of it is measured. So:
1. **One lap on foot with a clock round each suspect** (`performance.now()` round the call, in your scratch copy): one table, longest and how often.
2. **Mend what takes more than one step of his screen (2.8 ms), the largest first.** Cut it in pieces, do it before he walks, or do it less often. The picture stays as it is.
3. **The same lap again.** The aim: no frame over 13.9 ms, and lap 1 as good as lap 2.

My order, from the reports; change it when the clock says otherwise:
- **The land's shadow, every 10 s:** `outside/landdraw.js:24-29` turns 420,000 points a frame in four frames running, then sends 6.6 MB whole, inside `render`. E measured four long frames in a row inside `render`, 19 to 22 ms, last night. The shadow may take fifty frames instead of four; nobody sees that.
- **Places that come in while he already walks** (`areas/index.js:104`): the best fit for "worse on the first lap".
- **The plants gathered again every 12 m** (`hub/garden_wild.js:117-126`), every list sent whole.
- **A near car's new materials drawn for the first time** (`world.js:382-392, 639`).
- **The 67 MB picture file handed over by the app, and the clean-up after it** (`world.js:246, 376, 396`). Our bench cannot show the hand-over. If reading it in pieces is plain to do, do it; it needs no proof first.

## Know
- His own walk writes the truth: `%APPDATA%/com.solariz3d.t180-track-builder/input-late.log`, lines with `"what":"frames"`. None since the install at 01:09. Look again before step 3; read it, never write in that folder.
- E's laps of last night (`laps.sh`) stayed on D. Yours of `handback/p-d785-feet-O_2026-12-23.md` too. The recorder is in the hub (`walk/record.js`), so a small lap script is enough. 2560x1440, `--car-draws 30`. The laptop's screen is 240 Hz and its card may be held low: write its power limit once.
- `garden_wild.js`: touch only the gathering. E changes the stone in the same file on the new land.
- "Smooth" is his word to give, not ours: say what the clock says.

## READ FIRST (under `exo_memory/`)
`loop/reads_hitches_2026-12-24.md`, whole; `handback/p-d792-smooth-E_2026-12-23.md`; `loop/map_d792_walk_hitches_2026-12-23.md`, "What settles the three questions"; `loop/note_flights_uncapped_2026-12-23.md`; `research/frame_rate_standards_and_beyond_2026-12-23.md`.

## Yours
`app/home/world/world.js`, `outside/landdraw.js`, `outside/desert.js`, `areas/index.js`, `kit/`, `hub/sun.js`, `hub/garden_wild.js` (the gathering), `walk/`, `src-tauri/src/world.rs` if the file comes in pieces. Not `idle*.js`.
**Helpers, two or three at once from the first minute, each with its own files:** one writes the lap with the clocks, one starts on the land's shadow now, one on the places that come in late.

## How
- Code: new worktree `C:/consonance-scratch/o-l405-hitches`, branch `o-l405-hitches`, from `C:/Users/zackn/Downloads/t180-track-builder` at 70e0964 (main). Your empty `o-l405-roll` can go. Hand-back: your worktree `C:/consonance-scratch/o-l405-rec`. Pictures and logs: `C:/consonance-scratch/o-l405-out/`. Commit all before you hand on.
- **Build it with confidence.** When you hand on, the app runs two old tests, once: that is the test run. No new test file. If a cause is not plain in ten minutes, say so and take the next one.
- **The laptop:** reading and writing as much as you like. Browser and builds only through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`; not while `tasklist` shows `t180-track-builder.exe` or `acs.exe` (never close it); not with the card at 80 degrees or over (`nvidia-smi --query-gpu=temperature.gpu --format=csv,noheader`), then wait for under 70. The two laps run with the other slot empty: say so on the board first. Every run ends by itself within 6 minutes. Muted, titled `zz-headless-test`.
- The T-180 repository is public: no lap ids, room paths or words of his in it, no other maker's name. His tracks, saves and AC folder are read-only. Push nothing, install nothing.
- You may refuse or change this brief: say why.

## Hand-back, ten lines and one table
`exo_memory/handback/p-l405-hitches-O_2026-12-24.md`: `VERDICT: GREEN` (this branch can be merged), `HOLD` or `RED` on line 1; what was slow and what it takes now, before and after; what you did not find; what looks weakest; the MAP.md and changelog lines, for Harmonia; your line for `exo_memory/map/O.md` goes in that file. Then this line, and no other BASE line:
    BASE: C:/consonance-scratch/o-l405-hitches 70e0964655c945407f8c7896a8213a9a474d886f
Aim: the first table by 01:50, the mends by 02:45.

BASE: C:/consonance-scratch/o-l405-hitches 70e0964655c945407f8c7896a8213a9a474d886f
SOURCES: exo_memory/loop/reads_hitches_2026-12-24.md; exo_memory/handback/p-d792-smooth-E_2026-12-23.md; exo_memory/loop/start_walk_hitches_2026-12-23-D.md
NEXT: O hand_on exo_memory/handback/p-l405-hitches-O_2026-12-24.md when the second lap is in the table
