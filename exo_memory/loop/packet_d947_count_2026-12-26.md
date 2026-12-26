# Packet D947, node count: pane A: a run is counted for the piece it is for

LAP: D765 — count (graph D947)
TIER: prove it (gate) — seen at once: no; cheap to undo: yes
SPLIT: Papa first the ground a car meets in Assetto (D946); Alpha beside the palms the run gate's count (D947); Charlie the C: drive (D938), then the builder's desert at once under his road (D945), then the player's own cars on the tables in Assetto (D942); Echo the Sports-125 (D931) and the shots' table (D935) as soon as the machine is free, and between them where roads meet in the Assetto world (D943); Alpha what the world costs in Assetto (D940), then the wind, the palms and the green (D934); Bravo the frames after the hub shows (D926), then the hub's return from a lost graphics device (D944), then the hub's skin list (D944), then the loader that loads only what shows (D936); Oscar the light of the world in Assetto (D939), the sand's gain (D937) when the game is closed; Papa how the other places meet their roads (D941), and between them the Assetto world made lighter (D940) as soon as its limit is named, Harmonia the timing and the landings

## Where it stands
`pieceOf` in `consonance/hooks/piece.js` gives a seat ONE piece: the newest delivered and not handed on. Seats now hold two or three. Seen today in C:/Consonance/data/heavy-run.jsonl: Papa's land sheet for D940 (prove it) was counted as the yards' second look (D941, check it) and the queue then refused both; Charlie's janitor run for D938 (prove it) is counted under D945 (check it), whose two looks it would use up.

## What must come out
1. **A run is counted for the piece it is for:** a lap id at the head of --cmd that names an open piece of that seat ("P D941 look2") decides; else the newest, as today. An id that is not an open piece of that seat changes nothing, so nobody gets free runs by naming another's.
2. What cannot be found still lets the run go and says so, as today.
3. The hook at a plain test run gives the same answer as the queue.
**Wrong if** a check it piece gets a third free look by it; or a prove it run is refused for another piece's looks.

READ FIRST: C:/consonance-scratch/a-d809-shade-rec/consonance/hooks/piece.js, then C:/consonance-scratch/a-d809-shade-rec/consonance/tools/heavy-run-log.js.

## How to work
- Small: an hour is too long. In `C:/consonance-scratch/a-d809-shade-rec`: `git switch -c a-d947-count e8b063949`. The palms' and the green's code go on after it; their pictures wait for his game to close.
- **While acs.exe is open (this drive): no hidden browser, no world write, nothing over 2 GB, small runs one at a time, BelowNormal, through heavy-run.** Look for a timing's hold before a run. No helpers, no new worktree. Push nothing, put nothing on his machine.
- You may refuse or change this brief: say why, with what you saw.

## Hand-back
`exo_memory/handback/p-d947-count-A_2026-12-26.md` in `C:/consonance-scratch/a-d809-shade-rec`, ten lines at most: `VERDICT: GREEN`, `HOLD` or `RED`; `BRIEF: held` or `BRIEF: wrong: <what, and the path>`; what came of each point; what is weakest; the changelog line. This BASE line only:
    BASE: C:/consonance-scratch/a-d809-shade-rec e8b063949cde3a3d830088b007f3397496bb379a

BASE: C:/consonance-scratch/a-d809-shade-rec e8b063949cde3a3d830088b007f3397496bb379a
SOURCES: C:/consonance-scratch/a-d809-shade-rec/consonance/hooks/piece.js · C:/consonance-scratch/a-d809-shade-rec/consonance/tools/heavy-run-log.js
NEXT: A hand_on exo_memory/handback/p-d947-count-A_2026-12-26.md when a run named for one of two open pieces is counted for that one
