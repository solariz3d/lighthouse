# Map: what we make goes to the 12 TB the same day (librarian, D, 2026-12-26 14:3x)

**HIS, 14:27:** "why isnt the room FILLING UP THE 12 TB HDD STILL", then "FIX THAT". Before: 12-25 12:35 and 13:59, 11-29 01:23 ("it gets made onto the C drive, but then auto copies to store on the HDD as an automatic process").
**What he will see:** C: stays above 100 GB free by itself, and Z: fills. He does not have to say it a fifth time.

## Checked
- The night of 05:40 ran 28.7 min: 90 worktrees removed, 61.38 GB freed, C: 86.6 GB free. **Moved to Z:: 0**, though the list I marked had 115 folders (`C:/Consonance/data/janitor.jsonl`).
- By 14:28 C: had 35.1 GB: 51 GB made in 8 hours. The folders made or touched since 12-25 hold 78 GB, nearly all `*-out`: pictures, films, test output.
- The rule: a finished folder moves after 3 days idle (`janitor.js:110`, `FINISHED_IDLE`), one night a day. At this pace C: is full before the first one is old enough.
- Why 0 of 115: not proven. Likely the guard "in use": a thread that named a folder counts as working in it for 3 days, and Harmonia and I had just named all of them to check the list.
- **Mine:** the look owed this morning was not done; I found the 0 only when he asked.

## Done by hand, 14:30
`C:/consonance-scratch/lib-from-L-1225/tobig/tobig.cjs`, running: 301 finished `-out` and `-ev` folders last written before 06:00 today, 33.7 GB, to `Z:/consonance-archive/laps`. Every file compared by content, then **a junction stays at the old path, so every link, carry and hand-back still opens.** It stands aside for a hold, a waiting lone run and the game. Log beside it, `tobig.jsonl`. Kept by it: written lately 49 folders (18.3 GB), hard links 1 (4.7 GB), a link 1 (2.2 GB), a checkout inside 7.

## The lasting piece
1. **The junction makes the long wait needless:** nothing is lost to a seat by the move. An output folder idle 6 hours goes, named in a carry or a thread or not; a file open in it still stops it.
2. **Several times a day,** not one night: every 3 hours, with the same standing aside; at once when C: is under 100 GB.
3. **It says so when it fails:** a run that had folders to move and moved none is a red in `handoff-check`, not "exit 0".
4. The two big ones it may not take (hard links, 4.7 GB; a link, 2.2 GB): name what makes them.
5. My lean for after: `*-out` made on Z: from the start, by the same junction. Not first: films and pictures while being made want the fast drive, not measured.
Worktrees stay with the night; that half works. The other tools that walk the scratch root must not walk through the junctions twice (`janitor.js` keeps what is a link: look).

TIER: prove it (it removes files). **Wrong if** a path from a hand-back no longer opens; or a file is missing on Z:; or C: is under 60 GB again within a week with finished output on it.
SOURCES: consonance/tools/janitor.js
