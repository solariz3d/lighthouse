# Packet D793, node landfile: pane B: the baked land, small enough to go up

LAP: D765 — landfile (graph D793): the land's file under the push gate's limit
TIER: prove it (stored data) — seen at once: no; cheap to undo: yes
SPLIT: you alone. E, O and A are on D792; P is on D786; O and A have D789 too. None holds the land's file or what reads it.

## His words
12-23 23:02: "land pictures look good, all look good even lake and stars". So the new land may go on T-180 main, and its file is what stops it: the push gate refuses any file over 10,000,000 bytes.

## What must come out
1. **The file under 10,000,000 bytes with room to grow.** It is 10,566,195 now; plain gzip made it 6,512,418, nothing lost.
2. **The opened bytes equal the old ones,** all of them, by a hash of both. `tools/hub-land.cjs` writes the small form itself, and the same land gives the same file twice.
3. **The page opens it.** A file cut short or spoiled says so plainly; it never gives a half land.
4. **The hub's first picture is no later than now:** the time to fetch and open it, before and after, three times each, taken in turn.
5. One shared reader for the tests in place of the lines each has for itself.
**Wrong if** one height differs, or the hub opens later than it did.

## What is known
- `outside/desert.js:57` is the one place in the page that fetches it; `land.js` `parseLand(buf)` takes the plain bytes. 16 test files read it straight.
- `DecompressionStream` is in the browser and not used in the app yet. The name and form are yours; mind that a server or the app may open a `.gz` by itself before the page sees it.
- The branch's past holds the big files, so the land goes on main as one commit later. That is not this piece: rewrite no history.

**READ FIRST,** and name in the hand-back what you opened: the map, `C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_land_to_main_2026-12-23.md`, "The pieces"; `C:/Users/nname/Desktop/lighthouse/exo_memory/research/fast_worlds_hub_and_game_2026-12-23.md`.

## Yours
`app/home/world/outside/desert.js`, `app/home/world/outside/land.js`, `app/home/world/outside/landfile.js`, `app/home/world/outside/land.bin`, `app/home/world/outside/land.bin.gz`, `tools/hub-land.cjs`, `app/test/hub-areas.test.js`, `app/test/hub-ground.test.js`, `app/test/hub-land.test.js`, `app/test/hub-power.test.js`, `app/test/hub-river.test.js`, `app/test/hub-roads.test.js`, `app/test/hub-roadside.test.js`, `app/test/hub-solarfarm.test.js`, `app/test/hub-stand-base.test.js`, `app/test/hub-water.test.js`, `app/test/roadside-bridge.test.js`, `app/test/roadside-edges.test.js`, `app/test/roadside-index.test.js`, `app/test/roadside-night.test.js`, `app/test/roadside-rock.test.js`, `app/test/world-solids.test.js`, `app/test/landfile.js`, `CHANGELOG.md`, `MAP.md`, `exo_memory/pinned/B.md`. Names not there yet are for the new reader, if you want them.
The gate runs, by these names: `app/test/hub-land.test.js`, `app/test/hub-areas.test.js`. Run every test you touched once before you hand on, the independent ones beside each other.

**D791 `trees` stays yours and open:** its round waits for the machine, this mostly does not. Before you hand either one on, write in `exo_memory/pinned/B.md` which of the two is still open, with its packet's path: you may start fresh after a hand-on.

## How to work
- Code: worktree `C:/consonance-scratch/b-d793-landfile`, branch of that name, from T-180 ec0d606 (the head of `p-d786-join`), in the repository of `C:/Users/nname/Downloads/t180-fresh`, which itself is never built in. Hand-back: worktree `C:/consonance-scratch/b-d793-landfile-rec`, branch of that name, from `C:/Users/nname/Desktop/lighthouse/` at d2630bd0d. Named paths; all committed or removed before you hand on; logs in `C:/consonance-scratch/b-d793-landfile-out/`.
- No browser while `t180-track-builder.exe`, `T-180 hub preview.exe` or `acs.exe` is open, and one that runs ends itself within seconds if one of them opens; close none of them. Through `node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, with an end of its own at 6 minutes. Look at the lock before every command that works the machine; in a timing hold, only read, write and commit. Headless, muted, `zz-headless-test`; `CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core` in the command. D792's laps go before your timing.
- The repository is public: no lap ids, room paths or his words in code or commits. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d793-landfile-B_2026-12-23.md`: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; each row above with what you saw; what a branch that still reads the old file must change; what you opened of READ FIRST; what is weakest. At most 4000 bytes, and this BASE line only:
    BASE: C:/consonance-scratch/b-d793-landfile ec0d606be95d19ec49332735e57e30a4bf0f3149

BASE: C:/consonance-scratch/b-d793-landfile ec0d606be95d19ec49332735e57e30a4bf0f3149
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_land_to_main_2026-12-23.md
NEXT: B hand_on exo_memory/handback/p-d793-landfile-B_2026-12-23.md when the opened bytes equal the old ones and the hub opens no later
