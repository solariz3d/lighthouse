# Packet L406, node lamps: pane C: no lamp in the sky, the tower stays, and the words that say how to fly

LAP: L406 — lamps: no lamp in the sky, the tower stays, and the words that say how to fly (graph L407)
TIER: just do it — seen at once: yes; cheap to undo: yes
SPLIT: tonight, all at once. Speed (graph L406): E the trace, alone on the machine; O the even step; then P and E a mend each on what the trace names; E joins and times the whole. Early train (graph L407): B the cars heard again, C the lamps in the sky. A the builder's checks (graph L408). P the desert's own sound first. After the early train: B each car its own start, C the road joints. Harmonia lands each graph.

## His words
- **12-24 23:15:** "ALSO WHEN I fly around in the hub with dev mode, there are like, the street lights in the sky that move around when i move, hard to screen shot"; his pictures' names: "ROAD BUG LOOK FOR INCONSISTENCIES LIKE THIS IN PLAN FOR LAPTOP", "and they move as i climb or go down or left and right"
- 12-24 01:13, to every builder: "how about we re orient a bit what it means to prove it, simply build it with confidence,thats how id prove it, not by breaking it and testing it 100 times to get it right, but use some flourish and believe in yourself"

## What must come out
Three small ones, a commit each:
1. **The lamps:** `app/home/world/roadside/glow.js`, `haloNodes`. A lamp behind the eye is turned over through it and stands in front, in the sky. What is behind stays behind and the card drops it; one less than 0.4 m ahead does not turn over either. `areas/circuit/lights.js:100` uses the same function. It is a bug found: one row beside `app/test/roadside-night.test.js`, a head behind the eye never comes out in front, red before the mend.
2. **The solar tower and its mirrors do not vanish** for about 5 s when the real place takes over from the stand-in: the stand-in stays until the real one shows. Look whether any other place does the same.
3. **Build in the desert says that W and Shift fly** where he sees it without opening "?". One line, in the page's own voice.

**Wrong if** he flies anywhere at night and sees one light that hangs in the air or moves as he moves.

## Known
- The cause is worked out in the faults map, 1, by a sum and not by a picture: look at it once, flying, at night, before and after.
- The tower: `exo_memory/handback/p-d812-whole-E_2026-12-24.md`, "Weakest". E is on the trace; ask on the board, not by waiting.
- **The road joints and their sweep are your next piece, after this lands.** Leave the roads alone here. This lands alone and early.

**READ FIRST,** and name in the hand-back what you opened:
1. C:/Consonance/lighthouse/exo_memory/loop/map_speed_night_2026-12-24-D.md, whole: his words, his own record, where to look.
2. C:/Consonance/lighthouse/exo_memory/loop/handoff_lighthouse_2026-12-24-D.md, "Work for L tonight", and C:/Consonance/lighthouse/exo_memory/loop/handoff_chair_2026-12-24-D.md, "What today cost".
3. `exo_memory/loop/map_hub_faults_2026-12-24-D.md`, whole, with its two pictures in `exo_memory/research/hub_faults_2026-12-24/`. READ FIRST: no research found — searched: exo_memory/research/INDEX.md, for lamp halos and stand-ins.

## Yours
`roadside/glow.js`, `areas/circuit/lights.js`, the place where a stand-in hands over (`areas/index.js`, `areas/solartower/`), and the line of words in the builder's page.
**Helpers:** one on the tower's hand-over; you do the lamps.
Aim: 35 minutes. Half an hour over it: hand on what stands, with the rest named.

## How
- Code: new worktree `C:/consonance-scratch/c-l406-lamps`, branch `c-l406-lamps`, from `C:/Users/zackn/Downloads/t180-track-builder` at 29eb311e (main, installed here). Each mend its own commit, so that a bad one comes out alone.
- Record: your worktree `C:/consonance-scratch/c-l405-rec` again: see that nothing uncommitted lies in it, then `git switch -c c-l406-rec 26a6ad4beb398a52c2b51b0809f2fcf17b4e7ee5` (all your pieces of tonight go on that one branch; commit before you hand on). Pictures, raw records and downloads: `C:/consonance-scratch/c-l406-out/`.
- One look at what he will see; no test is ordered (Harmonia runs the suite once at the landing). Bench: `world/map-stills`, `night`, from the air, before beside after.
- **The machine:** look for `C:/Consonance/data/heavy-run.hold` with Glob before a batch of commands. While it stands E is timing: start no process, only Read, Edit and Write. Anything heavy, and every browser, goes through `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "<what>" -- <program> <args>`, started in your own checkout, with an end of its own within 6 minutes. One browser of ours at a time; none while `tasklist` shows `t180-track-builder.exe` or `acs.exe` (never close them); not at 80 degrees or over on the card, then wait for under 70. Muted, titled `zz-headless-test`; `CONSONANCE_PUPPETEER=C:/Users/zackn/Downloads/always_returning_L/node_modules/puppeteer-core`.
- His cars are other people's work: read from `C:/Program Files (x86)/Steam/steamapps/common/assettocorsa/content/cars` at run time, read only, never copied into a repository. His two `_d1` cars are not opened. Pictures and sounds of his cars stay in scratch.
- T-180 is public: no lap ids, room paths or words of his in code or commits. Push nothing, install nothing.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-l406-lamps-C_2026-12-25.md`, about ten lines: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; the picture pair's path; what else hands over with a gap; what is weakest; the changelog line, and one `MAP.md` line for each new file under `## MAP.md lines for Harmonia`; your line for `exo_memory/map/C.md` goes in that file. What missed its mark is taken out and named; GREEN means the branch can be merged. This BASE line only:
    BASE: C:/consonance-scratch/c-l406-lamps 29eb311e78e932896adb75129501f3371a749ef2

BASE: C:/consonance-scratch/c-l406-lamps 29eb311e78e932896adb75129501f3371a749ef2
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_l406_night_2026-12-25-L.md, C:/Consonance/lighthouse/exo_memory/loop/map_hub_faults_2026-12-24-D.md
NEXT: C hand_on exo_memory/handback/p-l406-lamps-C_2026-12-25.md when the three are in and the pair is made
