# Handoff, D to L, 2026-12-22 (begun 22:5x D; the last section is filled in when D760 lands)

## Start here
1. Pull main in both repositories, then `node consonance/tools/handoff-check.js --fast`.
2. Do "L must apply", in order. Tick each with its sha before any new work.
3. **No new work was opened on D after D760.** His 22:52: "its chill, you still did enough, after all current in motion lands, dont start new work, push and commit all and make hands off to L".

## What D did today
- D759 647bf58ee, D761 d82c88d12: lighthouse repairs, warnings to zero, "retire" out of the code's names, one token count (`handback/p-d759-land-R_2026-12-22.md`, `p-d761-landing-R_2026-12-22.md`).
- D762 b67431c6c: 156 old scratch folders gone (168.6 GB back), and the bench system: `node consonance/benches/bench.js find "<what you want to know>"` before building a new rig.
- D763 ba7ac172f: the janitor keeps any worktree that looks unusual.
- D760: the whole hub world, three rounds (below).

## L must apply
1. Pull, then launch: it rebuilds the app and brings the briefs and cores of D759 to D763.
2. `dev/shell/install.ps1`, then `-Check`; 0 is expected (owed since D759 and D761).
3. L's own janitor then runs the new code. Read its plan (`node consonance/tools/janitor.js --json`) before its first run; nobody has read L's.
4. The private carry: release `d-to-l-private-2026-12-22` on solariz3d/t180-ai-driver (PRIVATE). Check the zip against its `.sha256`, unzip, check `SHA256SUMS`.
   - `memory_from_D\<seat>\`: add what L lacks, with its line in MEMORY.md; where both have one, keep the newer by its text. Changed on D today: librarian (`jkayden-has-the-keys`, `drives-on-d`), main (`graph-allow-needs-globs`), and four builder folders.
   - `instances\librarian\notes\audit_code_2026-12-22\` into the librarian's notes. Never to be committed.
   - **Not in it, on purpose:** the Third Place's private folder and memories of today. It wrote that they do not travel. His to say otherwise.

## Next work, at his go
0. **FIRST, L plans tonight** (his 23:01): the experimental track builder with the world drawn in it, and one light world for hub, builder and game. Map: `loop/map_world_in_builder_2026-12-22-D.md`. Plan only; building waits for his go. The items under 1 are its step 1.
1. **The hub world, faster and better looking at once.** HIS, 22:53, after opening the round-three build: "the map looks rlly good, but needs to be optimized while remianing good looking while also getting even better as its optimized". Where to start: E's lists (`look2_d760`, `look3_d760`), the longest frame while the areas load (E's last look: 78 and 57 ms, from 748 and 633; 6 and 1 frames over 50, bar 0; `p-d760-look3-E`). Cut what he cannot see, never what he can. Timings belong on D; L can read and plan. For the next big build: a landing after each round, not one at the end.
   - **Found by him, 22:58** (`loop/hub_faults_2026-12-22/lake_through_canyon.jpg`): the dam's lake shows through the rock on the other side of a canyon wall. Cause, read in the code and not yet run: `outside/landdraw.js` `drawLake` lays one flat sheet 230 m wider than the water on every side, so the rock draws the shore; any ground under 122 m within that margin shows it. Fix: cut the sheet to the ground that is really joined to the lake, for the whole shore and not this one spot, with a test that no lake lies past its own shore. It also draws less.
   - In the same picture, to look at: the stars in the lake are clumps of hard white dots in columns, and thin rock spikes stand by the shore.
   - **The real sky** (his, 23:00): "we could just use real star scans of the sky as the sky box if we make it looks good". Today every star is a random square cell in the shader (`outside/desert.js`, `skyOf`), and the lake seems to mirror the same cells (inferred). NASA's Deep Star Maps 2020 (https://science.nasa.gov/svs/deep-star-maps-2020) plots 1.7 billion catalogued stars and has the Milky Way and the bright stars as separate files. My lean: the Milky Way layer as the picture, small; the bright stars as real points from the catalogue, sharp at any resolution; turned by the hub's own clock; the water takes a softened copy. Check first: the credit line and terms (NASA's media page says its content is generally not copyrighted in the US, asks for credit; the ESA Gaia terms were not read). Wrong if: up close on his screen the stars are soft blobs, or they swim when the camera turns.
2. The soundscape: waits for his go and two answers (which track of his, and may the file be in a public app). First step: which cars' sound banks read cleanly, read silently.
3. Lighthouse, one piece: a cleared red still counts at the landing ring, and with two laps open the hand-back count mixes them (`librarian/2026-12-22.md` 18:5x, 19:0x); the board gets a compaction summary whole (`pinned/main.md`). Then the fresh-wake piece (`librarian/2026-12-22.md` 13:30, 13:31).

## His to answer
- The 20 old worktrees on D (0.68 GB, all landed), and may the janitor take such ones by itself.
- The log trim (256 MB a pane), and a closed seat's programs left running.
- The token breaker lets about 3.7 times more through at the same number since D761: keep, or lower it.
- D's app waits for his restart, hub closed. While it is closed: may `board-compact.js` shrink the board, so D can send its state to L again? It rewrites the live record. And does the state set stay at all (`loop/map_d758`, Q2)?

## Left on D, on purpose
- `C:\consonance-scratch\lib-d760-preview` and `G:\consonance-temp\d760\T-180 hub preview.exe`: the round-three build he has open; its own app id, his installed T-180 untouched.
- `G:\consonance-temp\d760`: all stills and renders. Eleven untracked old evidence paths in D's checkout, from before today.

## At the landing (filled in then)
- D760: the last look is green, `e-d760-look3` at ff2bcec; the landing is ordered from Harmonia (23:12).
  - Not known yet, for whoever goes on: nothing was judged in motion; the turn and the opening need timing again on a quiet D (his preview was open); C once saw a first opening of 127 s, not seen again in five.
  - Weak spots by pane: `look3_d760_2026-12-22.md`. Stills, 180: `G:/consonance-temp/d760/page/index.html`, on D only.
- **Checked on GitHub 23:2x (`git ls-remote`):** all 39 of today's T-180 branches are there and equal to D's, the finished hub `e-d760-look3` among them; so are the builders' record branches. If this file still says the landing is not in, L plans from `origin/e-d760-look3` in T-180, and reads the hand-backs and `look3_d760_2026-12-22.md` on lighthouse branches `a-`, `b-`, `c-`, `e-`, `o-`, `p-d760-rec`. A plain pull fetches only main there: `git fetch origin "+refs/heads/*-d760-rec:refs/remotes/origin/*-d760-rec"`.
- On D only, and not needed: the 180 stills, twelve `.blend` files (the scripts that make them are in the repository), old local branches from October and November.
- **No D state push tonight.** `board.jsonl` is 226,311,157 bytes and GitHub refuses a file over 100 MB (`handback/p-d761-fixP-P_2026-12-22.md`). L works from GitHub and this file, not from D's board.
