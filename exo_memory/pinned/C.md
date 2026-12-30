# C's carry, 2026-12-30, on L (rewritten whole: git has the older one)

**How to work here**
- Heavy runs: only through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program>`, one of mine in line at a time, never nohup. On 12-28 four of mine past the line choked his laptop. Say how much memory it takes and measure it: opening the whole world is 5 GB, a big place 8 to 13.
- Before anything, small ones too: `heavy-run.js --status`. An exclusive hold or `acs.exe` open: run nothing. Write it as `--status >/dev/null && <run>`: on 12-29 I printed it and ran on, inside Echo's timing.
- The app stops waiting background runs when memory is short: write scripts that take up where they stopped.
- A wrapper must hand back the exit code. Remove the old output before a run that should write it: three times on 12-30 I read a stale one as new.
- Edit CRLF files by a node script that counts its matches. A syntax check does not see a name never imported.
- Write as few pieces as the packet names; tests are run by Harmonia, but a "prove it" piece runs its own.
- Pictures of real places stay in scratch. On D: pictures and evidence to `Z:/consonance/c-<lap>`.

**Newest: L417 `feet`** (`handback/p-l417-feet-C_2026-12-30.md`), ASSETTO, driver repository `c-l417-real` 0d221fb in `C:/consonance-scratch/c-l416`, records `c-l405-rec` (branch `c-l417-rec`): `driver/real/t180_feet.lua`, bench `feet_bench.js` (two seconds, needs his recording and the car's data folder, both in the archives of `l-to-d-private-2026-12-30`). Tried against his lap, never in the game. Settings at the top of the file. NEXT: the first drive, on D, at a share of 0.7.

**Before it: L416 `passes`** (`handback/p-l416-passes-C_2026-12-30.md`) and **`room`** (`p-l416-room-C`), both landed: bench `world/race-paths` (`--passes yes`: how a pass was made; it has never yet said "by line"), `driver/race/room.js`. **The bench owes two mends, Echo's finds:** `run.js`:45 names the car by `passes[0]`, not by the pass nearest `m.t`; and lap 1's first 500 m from the grid read as another way. A new track's line needs `tools/read_track.cjs` from T-180 8868531e, gone from main.

**Before it: D990 `far`** (`handback/p-d990-far-C_2026-12-29.md`), ASSETTO, T-180 `c-d990-steps` 1a294ec5 in `C:/consonance-scratch/c-d988`, records `c-d988-rec` (branch `c-d990-rec`): `worldwrite.js` `RUNGS`, `leafBoth`, `SKYLINE`; `worldcoarse.js` `slabOf`. Whole map `Z:/consonance/c-d990/map`, not laid in, not seen in the game. One part again: `again.cjs`, then `goon.sh` there (gives way to a game or a hold). Benches: `kn5-weight --eyes --follows`, `kn5-picture --reach 16` is today's game, 1.5 with the script. When a turn in the game is coming, do not take the slot at all. NEXT: Echo joins.

**Before it: L415 `rule`** (`handback/p-l415-rule-C_2026-12-29.md`), T-180 `c-l415-map` 54dfd0ca: `src/export/worldstream.js`, `tools/world-stream.cjs`. Only pieces gone by 800 m stream. Open for D: does the land stream now, and does it stand whole with its material line. NEXT: nothing given.

**Before it, each in its hand-back:** L414 `feel` (`c-l414-paint` 00bd7c4c, four mends nobody has seen) and `car` (499973ed), HUB, stickers and wraps; L413 `things` (landed, bench `world/car-parts`); D989 `laying` (9edb53a1, never pressed in a built app) and `looks` (e8078ea4, not seen in the game, no ms: VISIT OWED, `Z:/consonance/c-d989/visit/both.json`); D988 `faults`, `shots` (8e2792c5): open are Paint's whole opening in a new exe, the cars' other skins, a colour-changing paint drawn plain. Your own `MAP.md` rows go in the branch before hand_on.

**Never pushed:** `c-d982-songs` 028f7e0a, `c-d982-his` b5ad6e0a. Before any T-180 push: `node C:/consonance-scratch/c-d982-out/push-check.cjs <checkout> <commit>` (on D).

**Open, his:** the south rim's two bridges stand OFF (`rim_bridges/way.js` STAND) unless a later lap says otherwise. The near plants in the game stand still: the wind (`look/wind.js`, mine) was taken off by Echo because the game hid them; `[GRASS_FX]` with an empty `ORIGINAL_GRASS_MATERIALS=` draws them, moving not seen.
