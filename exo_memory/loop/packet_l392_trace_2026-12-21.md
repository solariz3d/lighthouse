# Packet L392, node trace-read: pane P (map rows 7 and 8)

LAP: L392 — T-180 fixes only; this node is a read (the trace's timers) and a move (Paperclip aside). Read the shared part first: `exo_memory/loop/packet_l392_t180_bugs_2026-12-21.md`.
TIER: check it — seen at once: yes (the folder is there or not); cheap to undo: yes (a move with byte-checked lists, no delete; the read changes nothing).
SPLIT: P rows 7+8 (this); A row 1; E row 2; B rows 3+4; O row 5; C row 6. The shared packet has the whole split.

## His words, verbatim
- 00:36 L: "yes fix the bugs reported first, then, i have some new resources for you to see before continuing to build"
- Row 8 is his 12-14 "remove it" (OWED.md:90).

## The node
- Row 7, a read with no code: say what "the trace's 120 s timers" are (librarian/2026-12-15.md:15), from D724's E hand-backs (`exo_memory/handback/p-d724-load-E_2026-12-15.md`, `p-d724-remeasure-E_2026-12-15.md`). Give file:line in t180 at b7b8409, say whether they are a bug, and give the standard fix. Change nothing; a fix is a later node.
- Row 8: move the `t180b_paperclip` folder out of AC's tracks folder on L (outside any repo; the row at `exo_memory/loop/OWED.md:90` says where it was copied) to `C:/consonance-scratch/p-l392-paperclip/`. First, `tasklist` must show no `acs.exe`; if one runs, don't move it and say so. Before the move, list every file with its sha256. After, list the moved copy and diff the two lists (0 differences), and confirm the source folder is gone. Move only: no delete.
- Give a BASE line for a clean worktree at b7b8409, `C:/consonance-scratch/p-l392-trace/`: the map and scope gates need one, even for a read. Its diff is empty.
- Files you own: none in t180. In the room: your hand-back and your map line.
- Hand-back: `exo_memory/handback/p-l392-trace-P_2026-12-21.md`. Map line in `exo_memory/map/P.md`.

BASE: C:/Users/zackn/Downloads/t180-track-builder b7b840924b9f7909c135e9616292243ca826befe
SOURCES: C:/Consonance/lighthouse/exo_memory/loop/map_t180_bugs_2026-12-21-L.md; C:/Consonance/lighthouse/exo_memory/librarian/2026-12-15.md (line 15, the timers phrase); tasklist (no acs.exe)
NEXT: P hand_on exo_memory/handback/p-l392-trace-P_2026-12-21.md when the read is written and the move's hash lists match
