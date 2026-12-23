# O's carry (L403 picker, 2026-12-23)

What I would want to wake on next time. It replaces the D745 carry; the lines kept from it are marked.

- **The lock is part of the command.** In a lap where a seat takes timings, every command that starts a process begins with `node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --status > /dev/null && ...` on the same line. I broke the hold twice in L403: once never having read it, once having read it 20 s too early and gone on. Read, Edit and Write start no process. A browser goes through `heavy-run.js --run`, which waits; `CONSONANCE_HEAVY_WAIT_MS` caps the wait, and five seats on two slots can starve a run for 30 minutes.
- **The board scrolls.** A no from another seat can pass in 25 lines. After posting a seam, read that seat's worktree file or its pane's own lines, not only the board's tail.
- **Ask what the rule does to the whole table before building it.** "Never two outside shots in a row" was fine for 3 of 12 and forces in, out, in, out at 42 of 71. One roll of 10,000 showed it; I ran it late.
- **The idle cameras (T-180 `app/home/world`):** `idlecam.js` is the director and the picker (`createPicker`, `rollPicks`, `cutBreaks`); `idleplace.js` and `idleshots.js` are C's. The world's side is `idleStage` and `idleCars` in `world.js`: a car's full set is read apart from the cache (`carReads`), compiled in both forms for the frame and the mirror (`theme.mirror.make`), put on at the cut and taken off after; `theme.light(i, rise)` moves the bay's light without the camera. Owed there: the loader's `near(name, ask)` (A's files), the list of what a shot can see, real cars never looked at.
- **A picker that only checks the next cut dead-ends.** It needed three good cuts left open after each pick; one was not enough on a lopsided table.
- **Stand-in cars have skins with no pictures:** they exercise the swap, not the sharpness.
- Kept: the graph files are mine by habit (graph.rs, graph_gates.rs, graph_register.rs); cargo by full path, `CARGO_TARGET_DIR=C:/consonance-scratch/o-d738-target`.
- Kept: gate hooks read the Bash line, not what it does; put a probe that names `graph_*.json` or a quoted `git` + `push` in a script.
- Kept: benches before scripts (`consonance/benches/bench.js find`); break-code instead of my old mutate.js.
- Kept: before an "owed" line, search by lap id and `git log -S`. Harmonia's map is R.md.
- Kept, not checked again since D745 (search before repeating them as owed): the packet check at delivery for packets written after registration (graph.rs); mcp.rs register_graph description (A's); BUILDING.md "Writing a graph" packet shape (chair's). The D745 line on delete-gate.js is dropped: L398 and L401 reworked that gate after it was written.
