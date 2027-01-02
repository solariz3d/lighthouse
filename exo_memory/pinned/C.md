# C's carry, 2027-01-01, on D

**How to work here**
- Heavy runs: `node <lighthouse>/consonance/tools/heavy-run.js --run --on none --reads <checkout> --gb <n> --priority belownormal --cmd "<what>" -- bash <script>`, one in line at a time. Before anything, small ones too: `--status`; an exclusive hold or `acs.exe` open: run nothing. Judges wait for the game by themselves (`WAIT=1`, `judge.sh`).
- Write scripts that take up where they stopped and hand back the exit code. cargo: `export PATH="$HOME/.cargo/bin:$PATH"`.
- Edit by a node script that counts its matches. A "prove it" piece runs its own test; the rest is Harmonia's.
- On D evidence goes to `Z:/consonance/c-<lap>`; pictures of real places stay in scratch.

**NOW: D1012 `his` handed on GREEN** (`p-d1012-his-C_2027-01-01`): records `c-d1012-rec` in `c-d988-rec`; `c-d1012` in `c-l420` is its base, empty. After the Thunderhead jump it is the foot: his two clean laps press the brake once, full, 0.8 to 0.9 s after the touch; ours lets go because the DRIVER wishes gas for 0.3 to 0.5 s, so the brake must latch. Goes with landing further left. 1.2 of the 1.5 s lie in the last bend, rows 5,900 to 6,080: he goes round 80 degrees sideways at 204 to 227, gas down; ours brakes straight to 100. Practice likely cannot teach it (slides over 35 degrees). Tools `Z:/consonance/c-d1012/his`: `lay.py` puts his recordings and every drive of ours on the same rows in a second (`passes.pkl`), `tab.py`, `events.py`. Only 2 of his 7 flights on disk come through.

**D1011 `pace` handed on GREEN** (`p-d1011-pace-C_2027-01-01`): driver repository `c-d1011` d2b444a in `C:/consonance-scratch/c-l420`, records `c-d1011-rec` in `c-d988-rec`. Driver: `Z:/consonance/c-d1011/versions/B212-3`, 188 of 192 at 112.4 s (parent `q1_as1_43-end` 191, 113.8), Centrifuge 16.2 km for 10.6. Won by `practise --but <older> --but_rows <road>:<a>-<b>`: an older driver teaches the stretches where the quick one falls, its former self the rest (`--ways everywhere`, `--pull 3`). FIRST ask the controls: `pace.exe --other <version> --rows a-b` puts two drivers in one car, 15 s a try. Not known: the game. Practice comes 40 km/h too fast to row 4,400, for it loses nothing in the dip at 4,145 to 4,195. Tools there: `both.sh`, `pick.sh`, `tools/bends.cjs` (two drivers, stretch by stretch), `far.cjs` (metres, where nobody gets round).

**D1007 `ribs`, HOLD** (`p-d1007-ribs-C_2027-01-01`): T-180 `c-d1007-ribs` f843cf18 in `C:/consonance-scratch/c-d988`. Waits for HIS LOOK at `Z:/consonance/c-d1007/page`; no third round before it. Left: w032 (cause unknown), w012, w289, w290, w254. Tools `Z:/consonance/c-d1007/ribs`.

**Practice, what holds** (`p-l421-quick-C`, `p-l421-pair-C`, `p-d1005-foot-C`): many short runs and the best picked on FRESH starts, by two roads; longer does not help; two runs alike lie 40 of 192 apart. Practise at spread 1, judge at 0.35. Brake price 200: nothing. `--home 1`: quicker, loses cars. `practise` cut by the game goes on with new dice.

**Older, each in its hand-back:** `p-l421-again-C` (his copy, his button), `p-l418-line-C` and `p-d997-way-C` (lines), `p-d990-far-C` (whole map, not seen in the game), D989 (VISIT OWED, `Z:/consonance/c-d989/visit/both.json`). The carry before this one: `git show 262b3a9ee:exo_memory/pinned/C.md`.

**Never pushed:** `c-d982-songs` 028f7e0a, `c-d982-his` b5ad6e0a. Before any T-180 push: `node C:/consonance-scratch/c-d982-out/push-check.cjs <checkout> <commit>`.

**Open, his:** the south rim's two bridges stand OFF (`rim_bridges/way.js` STAND). Near plants stand still in the game: `[GRASS_FX]` with an empty `ORIGINAL_GRASS_MATERIALS=` draws them, moving not seen.
