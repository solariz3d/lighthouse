# Packet gate, attacked from the history (2026-12-22)

All commands run in this folder. The room checkout was only read. "Refused" means by the new gate at C:/consonance-scratch/e-l398-refusals.

## Main findings
1. The gate rarely sees a packet reach the disk. On this machine 27 of 69 packets have no row in the gate's ledger, and it has judged no commit since 12-08.
2. Rule 1 refuses the same 67 when replayed at first commit. By my reading 42 touch the list and 25 do not.
3. For 15 of those 25, "write it as check it" is refused again. Four are hooks that are not gates: there is no true name for them.
4. Rule 2 refuses 4 of 12 landing packets, all rightly. It lets one clear second landing through (D757 land3), though the lap rule would stop that packet.
5. Most second landings had no landing packet: 18 of 22 by hand-back names.

## A1. Rule 1, the 67
`node replay.cjs`: 141 packets replayed at first commit, prior null; 67 go allow to deny, the same names as the sweep; 0 go deny to allow. 31 were already refused by the old gate, and all 31 still are.

`node table.cjs` (the names are my judgement; the last column is the gate's own answer):

| | packets | rewritten as "check it": passes | refused again |
|---|---|---|---|
| touches the list | 42 | 8 | 34 |
| does not | 25 | 10 | 15 (4 hook, 1 export, 10 heavy checks) |

By the rule's words all 67 refusals are right: none has a listed name in the parentheses. The advice misleads in these:
- **Hooks that are not gates (4):** l380_build_C, d734_recall, d736, d744. As check it they are refused for touching "a hook or gate" and told to name something from a list with no "hook". The author must call it a gate, or use an Amended TOUCHES line.
- **The word "export" (1):** d758_cut_A, a leave-screen field. As check it, it is told to name export, which is untrue.
- **Heavy checks (10):** d733, d757 dev_O, read4_B, rust_A, stamp_C, wake_A, d758 read_B, rows_O, fix_A, read2_B. The line quoted is often not an order: deleted `*.mutants.js` names, a cited hand-back, or "full suite at Harmonia's land" (wake_A, rows_O). Some do order mutants too (rust_A, stamp_C, fix_A).
- **The first advice under-tiers (8):** l381_attic (deletes), l383, l393_land, l393_tools, l393_blockout2, l393_seam, l393_drivetest, l397_paneverb. They touch the list, and "check it" passes with nothing said.
- **"Names nothing it touches" is untrue (9):** l361 x2, l380_land, d726, d727, d729, l397_land, l397_paneverb, l397_fix name it later on the same line. They are refused for its place.

Closest call: d758_fix_A. Silent faults, a blocking red, not cheap to undo, but code and not on the list.

## A2. Rule 2, replayed at each landing packet's first commit
`node replay.cjs`: 13 packets are named _land_, 12 are read as landing packets, 4 refused.

| packet | commit | answer | right? |
|---|---|---|---|
| l380_land_Q | b25e9d3f7 | allow | right: first |
| l393_land | f4c3835ce | allow | right: first |
| l395_land | c82266179 | allow | right: first |
| l396_land | 93860541d | REFUSED | right: its LAP is L395, and p-l395-land-R is in |
| l397_land | 823f153e6 | allow | right: first |
| d757_land | a6fb82b9d | allow, no lap read | right: first |
| d757_land2 | 44ab22b3a | REFUSED | right: p-d757-land-R is in |
| d757_land3 | ff86cacec | allow, no lap read | WRONG: third landing. `LAP: D757. LEDGER...` does not parse. Readable, it is refused (`node sim.cjs`) |
| d757_land4 | 45e4d1d9a | REFUSED | right: three landings are in |
| d758_land | dee80d70c | allow | right: first |
| d758_land2 | fc82d38b0 | REFUSED | right: pass 1 landed, though its code was held back |
| l398_land | c1020b471 | allow | right: first |
| d745_prust_land | d2e04b9ed | allow, not a landing packet | cannot tell: it orders a pane, with a landing section; p-d745-land-R was in. Titled to the lander, it is refused |

The lap rule refuses d757_land and d757_land3 as new packets (no readable LAP line), so the whole hook would stop both. Once that line is fixed, land3 meets rule 2.

## B. Real habits that get past
| habit | count | command |
|---|---|---|
| Packets reach disk without the gate seeing a write (this machine) | 27 of 69: 14 of L393, 7 of L395, 6 older | `node ledger.cjs; node disk.cjs` |
| The commit check judges nothing | 0 judged since 12-08; 7 rows, all allow-error `spawnSync git ENOENT` | `node disk.cjs` |
| Packets the old gate refuses, committed anyway | 31 of 141; 30 have no row here (many are D's), 1 was refused and committed (l387) | `node ledger.cjs` |
| Landings with no landing packet | 86 landing hand-backs, 12 landing packets; 12 laps landed more than once, 22 extra landings, 18 with no packet | `node habits.cjs` |
| `LAP: D757. LEDGER ID` does not parse | 11, two of them landing packets | `node habits.cjs` |
| LAP id differs from the file's id | 8 (one only by letter case) | `node habits.cjs` |
| Landing hand-backs whose names rule 2 cannot read (-landing-, -reland-, -landA-, -land-web-) | 21 of 86 | `node habits.cjs` |
| "check it" on top, "the ... node is prove it" beside it | 2 (d724 x2) | `node advice.cjs` |

- **How it happens:** the chair builds packets in a scratch folder by script, then runs `cp ... && git add ... && git commit` as one command (L397, L398 twice; `node how.cjs`). At that moment nothing is staged, so the gate reads 0 packets (`node commitleg.cjs`). A message with a line break or a semicolon before the paths also gives 0; a glob or a shell variable throws and allows.
- L398's 7 packets were judged only because the chair's own gate.sh fed them to the hook. L397's 5 look the same (5 rows in 0.75 s; inferred). A chair who skips that step meets no gate.
- **A different id passes:** l396_land, had it said LAP: L396, is allowed. l397_fix orders L397's re-land under D756, in a packet not named as a landing.
- Tried, not seen in the history: an unnamed prove it in a node's own TIER line, or in an Amended section, is allowed. So is a listed name that is untrue, `prove it (gate)` on a CSS change.

**Smallest fix:** judge packets where they cannot be skipped, at the commit itself (a git pre-commit hook reading the staged packets). For rule 1, let the list or the message say what a hook that is not a gate should be called.

## Not replayed, and limits
- The moment of writing. I used the first commit's tree; hand-backs then uncommitted or unpulled are not seen.
- The other machine's ledger is not here, so nothing is claimed about how its 72 packets were written. The machine split is by lap prefix and paths in the text (inferred).
- Extra landings are counted from hand-back file names. I did not check each for a push to main; L363's 8 are pieces of one long lap.
- `how.cjs` reads the chair's and librarian's local session logs, only for tool calls naming packets. Those logs hold only recent sessions, so how L393 and L395 were written is inferred.
- Which name each packet touches is from titles, node lists, file lists and tier lines, not every packet read whole.

## The 67
| packet | name from the list | why | rewritten as "check it" |
|---|---|---|---|
| l361_save_on_leave_2026-12-12 | stored data | its own line says "Category: stored data" | refused: a harness |
| l361_history_back_2026-12-12 | stored data | its own line says "Category: stored data" | refused: a harness |
| l378_before_the_restart_2026-12-15 | concurrency | two sinks green in one second must make one ring; the claim lock | refused: install |
| l380_land_Q_2026-12-15 | install, push | its line says a hook install and a push | refused: install, a hook or gate |
| l381_attic_P_2026-12-15 | deletes | prunes old transcripts for good | passes |
| l383_old_loop_out_2026-12-15 | gate | ADDRESS_TABLE and the pane verbs' gates | passes |
| d726_settle_l_handover_2026-12-16 | install, push | a hook into settings.json; push of main | refused: push, a hook or gate |
| d727_rust_lap_2026-12-16 | gate | node gates (E); also the landing's push | refused: push, a hook or gate |
| d729_tools_gates_2026-12-16 | gate, install, concurrency | gates, the installer, the heavy-run lock | refused: install, a hook or gate |
| d734_replan_2026-12-18 | gate | the verdict gate | refused: a hook or gate |
| d735_pass_loop_2026-12-19 | gate | graph_gates.rs | refused: mutants |
| d737_pass_loop_2026-12-19 | install | a hook registered in install.ps1 | refused: install, a hook or gate |
| d738_step2_2026-12-19 | install | install.ps1 is in a node's allow list | refused: install, a hook or gate |
| d739_pass5_2026-12-19 | gate | gate and digest-gate nodes | refused: mutants |
| d740_pass6_2026-12-19 | gate | the private gate | refused: mutants |
| d741_pass7_2026-12-19 | gate | the private gate | refused: mutants |
| d742_pass8_2026-12-19 | gate | the private gate | refused: a hook or gate |
| d743_pass9_2026-12-19 | gate | the private gate | refused: a hook or gate |
| d745_late_before_relaunch_2026-12-19 | gate, concurrency | push-gate.js and the heavy-run lock | refused: install, push, a hook or gate |
| d745_prust_land_2026-12-20 | install, push | its landing section installs tools and pushes | refused: install, push, a hook or gate |
| d749_cut_2026-12-20 | gate | four gate nodes | refused: a hook or gate |
| d749_pass2_2026-12-20 | gate | digest, graph-write and baton gates | refused: mutants |
| d749_pass3_2026-12-20 | gate | the dispatch gate | refused: mutants |
| d750_2026-12-20 | gate | sources-gate and reply-slot | refused: a hook or gate |
| d751_2026-12-20 | gate, concurrency | graph_gates.rs; lock logic if touched | refused: mutants |
| d752_2026-12-20 | gate | dream-gate and sources-gate | refused: a hook or gate |
| d755_2026-12-20 | push | every worktree branch pushed | refused: install |
| l393_blockout_2026-12-21 | geometry | decks, ramps, seams | refused: src/export/ |
| l393_land_2026-12-21 | push, install | lands records, installs BUILDING.md | passes |
| l393_testpiece_2026-12-21 | geometry, export | a drivable piece, glb to kn5 | refused: src/export/ |
| l393_tools_2026-12-21 | install | installs six skills in the seat's project (weak: a local copy) | passes |
| l393_driveread_2026-12-21 | geometry, export | measures the exported piece (a read) | refused: src/export/ |
| l393_blockout2_2026-12-21 | geometry | the blockout again, with the seam rule | passes |
| l393_seam_2026-12-21 | geometry | planted cracks against the seam rule | passes |
| l393_drivetest_2026-12-21 | geometry | drive surfaces from the builder's geometry | passes |
| l396_land_2026-12-21 | push | pushes through push-gate | refused: push, a hook or gate |
| l397_land_2026-12-21 | push, gate | its own line says both | refused: push, a hook or gate |
| l397_paneverb_2026-12-21 | gate | its own line says "It is a gate" | passes |
| l397_fix_2026-12-21 | push | its own line says a push | refused: push, a hook or gate |
| d757_land4_2026-12-21 | push, release | push; release exe staged | refused: push, a hook or gate |
| d758_land_2026-12-21 | push, release | push; release exe staged | refused: push, a hook or gate |
| d758_land2_2026-12-21 | push | pushes through push-gate | refused: push, a hook or gate |
| l377_graph_ends_at_harmonia_2026-12-15 | none: check it | delivery code in graph.rs and briefs; touches the list only by its landing section | passes |
| l380_build_C_2026-12-15 | none: check it | a session-start hook that serves a carry; a hook, not a gate | refused: a hook or gate |
| l380_build_E_2026-12-15 | none: check it | retire code | passes |
| l380_build_O_2026-12-15 | none: check it | respawn code | passes |
| l380_build_P_2026-12-15 | none: check it | the fresh line ("gate" there is a condition) | passes |
| l380_gate_O_2026-12-15 | none: check it | a respawn condition, not a gate of the room | passes |
| d733_red_route_now_2026-12-16 | none: check it | one Rust test, a read, two map lines; the list only by its landing | refused: mutants |
| d734_recall_2026-12-18 | none: check it | the recall hook; a hook, not a gate; not installed by the node | refused: a hook or gate |
| d736_pass_loop_2026-12-19 | none: check it | delivery code and the wake hook; a hook, not a gate | refused: a hook or gate |
| d744_pass10_2026-12-19 | none: check it | the recall hook; a hook, not a gate | refused: a hook or gate |
| l393_frame_2026-12-21 | none: check it | a read of poses and slots (geometry arguable) | passes |
| l393_readfirst_2026-12-21 | none: check it | brief text | passes |
| l393_stills_2026-12-21 | none: check it | renders | passes |
| l393_hubstills_2026-12-21 | none: check it | renders | passes |
| l393_stills2_2026-12-21 | none: check it | renders | passes |
| d757_dev_O_2026-12-21 | none: check it | removes shipped scripts: code, which the rule excludes | refused: mutants |
| d757_read4_B_2026-12-21 | none: check it | a read of removals | refused: mutants |
| d757_rust_A_2026-12-21 | none: check it | removes code; writes one launch stamp | refused: mutants |
| d757_stamp_C_2026-12-21 | none: check it | a reader of the stamp | refused: mutants |
| d757_wake_A_2026-12-21 | none: check it | removes one test row | refused: a full suite |
| d758_cut_A_2026-12-21 | none: check it | removes code; its "export half" is a leave-screen field, not export | refused: src/export/ |
| d758_read_B_2026-12-21 | none: check it | a read of the cut | refused: a harness |
| d758_rows_O_2026-12-21 | none: check it | baseline and manifest rows; the map itself said check it | refused: a full suite |
| d758_fix_A_2026-12-21 | none: check it | two test rows for silent seat-resume faults; code, not data (closest call) | refused: mutants |
| d758_read2_B_2026-12-21 | none: check it | a read of the fix | refused: mutants |
