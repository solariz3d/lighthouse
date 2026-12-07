# LAP — the one lap open at a time

His rule (12-06 02:52, `librarian/2026-12-06.laptop.md`): a LAP is one substantial chunk of a project, and only one is open at a time.
MINI LAPS are its pieces across the panes; no pane gets its own lap. Read by `consonance/tools/lap-open.js` (L306) and the packet and
dispatch gates.

- status is the first word: `open`, `landed` or `dropped`. A `landed` row's sha must be an ancestor of origin/main, or the lap is still open.
- One lap open at a time PER MACHINE (machine column, L or D; ruled 05:0x on O's §4, his to overrule). `parallel` is a status that joins the open set, written only with his words on the packet's PARALLEL: line.
- The librarian opens and closes rows here itself, with no order (O's F13, 05:5x). A new row may be `open` only when no other lap is open on its machine. A second lap at once is his to ask for, and the packet carries his words on a
  `PARALLEL:` line.

| id | machine | chunk | opened | status | sha |
|---|---|---|---|---|---|
| L306 | L | the LAP gate (packet loop/packet_room_lap_gate_2026-12-06.md) | 2026-12-06 04:2x L | landed d38316eda (the last of 5 merges: C, A, B, E, then E's survivor-3 row f214fcd03; handback/p-l306-landing-P_2026-12-06.md) | d38316eda |
| L307 | L | native door fix, owed gate and tool defects; step 0 live read only beside L306 (packet loop/packet_room_native_fix_2026-12-06.md, PARALLEL: his "do it." 06:39) | 2026-12-06 06:4x L | landed 28a0d8252 (C, A, O); parked on origin for D: b-l307-native c36c38295, c-l307-gates 8af170809 | - |
| L309 | L | prune the room; step 0 inventory only beside L306/L307 (packet loop/packet_room_prune_2026-12-06.md, PARALLEL: his 07:09 words) | 2026-12-06 07:1x L | parallel | - |
| D698 | D | the lighthouse pick-up from L, alone: the full Rust set (P), the L309 removals and two COMMITTEE.md rules (A, read by E), the OWED rows L307 fixed (O), one landing of b-l307-native c36c38295, c-l307-gates 8af170809 and the removals (P), then the one restart; no packet file, the chair's orders and handoff_lighthouse_2026-12-06-L.md "D must apply" are its source; row opened late, 10:0x, at his lap-shape pointer | 2026-12-06 09:55 D | landed 0888bc1a3 (P, four pieces one at a time, each an ancestor of origin before the next; handback p-d698-land-P on origin 2e1bc0c3a); rebuild and restart at his word | 0888bc1a3 |
| D699 | D | the track builder's AI driver on D after the restart: step 0 (A), the law in sequence (B, one owner of follow/t180_inp_controller.lua), the writer and cars (O), AC runs and the rules286 fixture (E), drift targets on the capped profile (C), landings one piece at a time (P); map librarian/2026-12-06.md "11:00"; packet loop/packet_d699_track_builder_2026-12-06.md | 2026-12-06 11:0x D | landed 8a23f3006 (driver 2aa5785cc, release d699-o-2026-12-06; all-clear librarian 14:18) | - |
| D700 | D | the AI driver on L-S4 after D699: the post-merge overshoot (H5L P3, 8.65 m) and the take-off at rows 224-240 over 230 km/h; map librarian/2026-12-06.md "15:50"; the chair divides | 2026-12-06 15:5x D | landed dd267cd05 (driver 3ac4f8f51 with v5h 37f937d71; v5i 9024fc3b parked; all-clear librarian 16:2x) | - |
| D701 | D | the AI driver after v5h: which gas the engine takes (the column lags p201 ~0.7 s), wheelspin before 6 deg, the writer's downshift to 1st at 105 km/h, the pit-lane park gap; map librarian/2026-12-06.md "16:3x"; the chair divides | 2026-12-06 16:3x D | landed 72540367c (driver e1a6ea099 with v5j-v5l bdee5e6e4; release d701-o-2026-12-06; all-clear librarian 18:0x) | - |
| D702 | D | the AI driver on the L-S4 bank after OL1: the yaw over the ask at rows 70-106 and the drive-off at row 106; the launch's missing wheel-speed column; C reads the gas-column disagreement; map librarian/2026-12-06.md "18:0x"; the chair divides | 2026-12-06 18:0x D | landed e24681e71 (driver 4c16cc243 with v5m-v5o 7c4bdda98 and harness 434dad5ab; release d702-o-2026-12-06; K1 RED and open; all-clear librarian 19:2x) | - |
| D703 | D | the AI driver after D702: the bank's braking bins (60, 80) and which law term asks the brake where his line asks 572-601 km/h; the departure at rows 603-650 by the narrowing right edge; map librarian/2026-12-06.md "19:3x"; the chair divides | 2026-12-06 19:3x D | open | - |
