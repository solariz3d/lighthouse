# Packet D732: main's base reds, the card trim, the ring digest gate (chair, 2026-12-16 15:1x D)

LAP: D732 (the LAP.md row). LEDGER ID: D732. Graph: exo_memory/loop/graph_D732.json.
Shape: A (gen-brief), P (digest gate), C, E, O (research reads) are roots. B (the freeze) is a join on C, E and O. Sinks A, P, B ring Harmonia (R).

HIS WORDS: 08:50 D (map_all_lighthouse_2026-12-16-D.md:3): "do all of lighthouse work in planned out chunks per lap. No restart till all is done"

THE OBJECT: exo_memory/loop/map_d732_base_reds_2026-12-16-D.md (librarian, 5c4f16acb). Read your piece there yourself; lines may have moved.
RULE, every node: never make a red green by changing a test. A test you think is wrong is a hand-back finding, not an edit.

THE CHAIR'S PICKS: piece 1 (a), a gen-brief transformation; the master BOOT.md keeps its pointer. Piece 2 (a), read and re-freeze, the d0d610d7a precedent. (b) for piece 2 narrows the check and is not taken.

NODES (disjoint files):
- genbrief, A: piece 1. In consonance/src-tauri/gen-brief.ps1, leave BOOT.md's "Carriers of the old label" list (BOOT.md:35-38 today) out of the shipped brief, the way the traces-section anchors work at gen-brief.ps1:87. Do not touch the self-check (:197-218) or BOOT.md. Falsifier: `node --test --test-concurrency=1 consonance/tools/gen-brief-gate.test.js` fail 0 on your tree, AND `grep -c "the_living_wave.md:5" exo_memory/BOOT.md` still 1. Do not regenerate or commit the shipped brief/BOOT.md (a separate row). TIER check it.
- digest, P: piece 4. consonance/src-tauri/src/mcp.rs:3624-3628 hashes the shared checkout's working file, so a stale untracked copy delivered D729 and D730 with the wrong digest (a false pass). Hash the committed blob (e.g. `git rev-parse <ref>:<p>` after a fetch of origin/main), and fall back to the working file only when the path is untracked everywhere; say which ref you chose and why. Test first, red before the fix: (1) a pointer whose file exists only in a pushed commit is hashed, not refused; (2) a planted stale untracked copy in the checkout does not change the digest. Run only your new tests and the digest tests, under `node consonance/tools/heavy-run.js` at BelowNormal, in the background. TIER prove it (raised by the chair: a delivery gate that passed falsely twice). Mutation is R's, at landing.
- read-c, C / read-e, E / read-o, O: piece 2, read only. Read each note on your list below in full. For each, one row in your hand-back: path, blob (`git hash-object`), "instructs a seat: yes/no", "carries wording in carrier-drift.registry.json `withdrawals`: yes (line) / no", and CLEAN or HOLD. Commit nothing but your hand-back. A HOLD is a red: it comes to me. TIER check it.
- freeze, B (delivered when C, E and O are green): read your own list below the same way, then add every CLEAN note (yours and the three hand-backs') to `ch4_corpus.files` in consonance/tools/carrier-drift.registry.json, one `_refreeze_log` entry each with its reader and blob, as d0d610d7a did. Check each reader's blob against the file at base before you freeze it. Falsifier: `node consonance/tools/carrier-drift.js` rc 0, and `node --test --test-concurrency=1 consonance/tools/carrier-drift.test.js` fail 0. If :494 (MUTATION) stays red after the freeze, it has a cause of its own: name it, don't edit the test. TIER check it.

PIECE F, for Harmonia (R) at landing, not a node: the card trim is built, branch d732-card-LIB 862af09e9 (worktree C:/consonance-scratch/LIB-d732), one file exo_memory/cards/claim-your-continuity.md. Merge it with the sinks. Its falsifier is the cargo row `light_the_librarian_intake_is_under_target_with_the_cards_and_the_room` (main.rs:11615, the `strict.len() + 2_000` assert at :11645) on the merged tree under the heavy-run lock; the librarian inferred green by ~330 B, so it is a measurement, not a given. Run it in the same cargo run as P's tests, and the mutation for P's gate. Then check whether the live intake reads C:\Users\nname\.consonance\cards\claim-your-continuity.md (installed copy 9,399 B, old); if it does, install the new card with the old copy kept beside it, and say so.

EVERY NODE: worktree C:/consonance-scratch/<letter>-d732 off the base, branch d732-<node>-<letter>. Your hand-back's BASE line is exactly `BASE: C:/consonance-scratch/<letter>-d732 5c4f16acba4ee799f8228c415319527162d58136`, never the shared checkout. Commit by path. `git status --short` empty before hand_on. A, P and B carry their missing lines into exo_memory/map/<letter>.md (your file); C, E and O commit nothing but the hand-back. An owed diff outside your allow goes as a committed .patch under your hand-back's _evidence folder. Hand back with hand_on.
You may refuse, with the reason.

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the GPU hold with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.

THE 52 NOTES (git add-date, bytes, path; from `node consonance/tools/carrier-drift.js`, all CH4-DRIFT-ADDED):

C:
- 2026-11-29 4335 exo_memory/research/kurzgesagt_backgrounds_from_frames_2026-11-29.md
- 2026-12-02 12673 exo_memory/research/kids_craft_2026-12-02.md
- 2026-12-02 13795 exo_memory/research/kids_pacing_2026-12-02.md
- 2026-12-02 15402 exo_memory/research/kids_platform_2026-12-02.md
- 2026-12-02 15927 exo_memory/research/kids_grief_2026-12-02.md
- 2026-12-02 17502 exo_memory/research/xai_coding_learn_2026-12-02.md
- 2026-12-02 20695 exo_memory/research/codex_learn_2026-12-02.md
- 2026-12-02 2199 exo_memory/research/kids_name_check_2026-12-02.md
- 2026-12-02 27058 exo_memory/research/room_vs_native_match_2026-12-02.md
- 2026-12-02 28366 exo_memory/research/open_source_orchestrators_learn_2026-12-02.md
- 2026-12-02 29673 exo_memory/research/claude_code_native_catalogue_2026-12-02.md
- 2026-12-02 3097 exo_memory/research/kids_channel_collation_2026-12-02.md
- 2026-12-02 3991 exo_memory/research/codex_grok_learn_combined_2026-12-02.md
- 2026-12-02 41592 exo_memory/research/room_built_inventory_2026-12-02.md

E:
- 2026-12-03 12298 exo_memory/research/ac_setups_for_ai_cars_2026-12-03.md
- 2026-12-03 23702 exo_memory/research/t180_driver_reads_geometry_at_runtime_2026-12-03.md
- 2026-12-03 26333 exo_memory/research/builder_ci_cloud_shards_2026-12-03.md
- 2026-12-03 29046 exo_memory/research/t180_driver_reacts_to_other_cars_2026-12-03.md
- 2026-12-03 3246 exo_memory/research/csp_crash_public_reports_2026-12-03.md
- 2026-12-03 5368 exo_memory/research/mutation_testing_at_scale_2026-12-03.md
- 2026-12-06 5125 exo_memory/research/path_forward_2026-12-06.md
- 2026-12-06 5158 exo_memory/research/review_convergence_2026-12-06.md
- 2026-12-06 6801 exo_memory/research/native_door_review_2026-12-06.md
- 2026-12-07 2190 exo_memory/research/fable_jumpsys_2026-12-07.md
- 2026-12-07 2270 exo_memory/research/fable_steer_2026-12-07.md
- 2026-12-07 2509 exo_memory/research/fable_landing_2026-12-07.md
- 2026-12-07 4793 exo_memory/research/outside_controller_review_2026-12-07.md
- 2026-12-07 5563 exo_memory/research/realtyre_synthesis_2026-12-07.md
- 2026-12-10 25690 exo_memory/research/t180_garage_research_2026-12-10.md

O:
- 2026-12-09 19588 exo_memory/research/cm_drive_parity_table_2026-12-09.md
- 2026-12-09 22759 exo_memory/research/cm_drive_map_modes_2026-12-09.md
- 2026-12-09 23261 exo_memory/research/cm_structure_map_2026-12-09.md
- 2026-12-09 2761 exo_memory/research/speed_racer_ai_cars_siggraph2008.md
- 2026-12-09 2776 exo_memory/research/livery_cars_measured_2026-12-09.md
- 2026-12-09 31634 exo_memory/research/cm_drive_map_screen_2026-12-09.md
- 2026-12-09 3656 exo_memory/research/livery_pipeline_2026-12-09.md
- 2026-12-09 4044 exo_memory/research/livery_editors_ux_2026-12-09.md
- 2026-12-09 4079 exo_memory/research/speed_racer_ui_direction_2026-12-09.md
- 2026-12-09 4395 exo_memory/research/multiplayer_ai_options_2026-12-09.md
- 2026-12-09 67966 exo_memory/research/cm_acsettings_map_2026-12-09.md
- 2026-12-09 69813 exo_memory/research/cm_settings_map2_2026-12-09.md

B:
- 2026-12-12 20773 exo_memory/research/hub_telemetry_second_screen_2026-12-12.md
- 2026-12-12 21978 exo_memory/research/reflection_point_vibe_2026-12-12.md
- 2026-12-12 27127 exo_memory/research/hub_lighting_two_modes_2026-12-12.md
- 2026-12-12 38961 exo_memory/research/reflection_point_hub_2026-12-12.md
- 2026-12-13 10232 exo_memory/research/showroom_solarpunk_brutalism_2026-12-13.md
- 2026-12-13 11639 exo_memory/research/showroom_idle_cameras_2026-12-13.md
- 2026-12-14 13999 exo_memory/research/graphs_vs_hub_loop_2026-12-14.md
- 2026-12-14 20760 exo_memory/research/world_scale_for_speed_2026-12-14.md
- 2026-12-14 22997 exo_memory/research/consonance_as_graph_2026-12-14.md
- 2026-12-14 48796 exo_memory/research/t180_real_track_research_2026-12-14.md
- 2026-12-14 7448 exo_memory/research/showroom_outside_2026-12-14.md

SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_d732_base_reds_2026-12-16-D.md; C:/Users/nname/Desktop/lighthouse/consonance/tools/carrier-drift.js:200-240 (run, 52 findings); C:/Users/nname/Desktop/lighthouse/consonance/src-tauri/src/mcp.rs:3612-3632; C:/Users/nname/Desktop/lighthouse/consonance/src-tauri/src/main.rs:11573-11578,11615-11648; git show d0d610d7a; git rev-parse d732-card-LIB = 862af09e9; heavy-run.js --status (no hold)

NEXT: R lands A, P, B and LIB's d732-card-LIB when the app rings Harmonia with all three sinks green
