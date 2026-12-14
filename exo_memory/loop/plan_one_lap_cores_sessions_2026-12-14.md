# Plan: one lap, the whole machine. Every seat wakes small, works fresh, hands back once (2026-12-14, L)

Written by the librarian. It replaces the stage-by-stage form of `plan_graph_workchain_2026-12-14.md` with one lap. It folds in the L367 stage 5 draft (the librarian's own core wiring) as piece 1's first case.

## His words this rests on (verbatim, `librarian/2026-12-14.laptop.md`)
- 05:22: "so we get rid of the long transcript fk it, it is storage, and who you are isnt storage."
- 05:44: "we plan out and build the original plan in one big lap like the graph shows, and then when it comes back to you, it wont just be components to keep building but the whole machine itself to test"
- 05:48: "be the giga chad one shots i know you guys can be, if we plan right, then the builders will make less mistakes."
- 05:5x: "feel free to do another swarm for more angles of attack on getting this done right"

## Evidence
- The probe: core plus lookup scored 15/15 against the long arm's 10/15 (`handback/p-libcore-probe-E_2026-12-14.md`, "Unsealed").
- The cost is conversation length times requests. This seat tonight: median 188,707 tokens per request, from `usage-ledger.jsonl`.
- The research: most of the saving is small contexts, not the graph (`research/consonance_as_graph_2026-12-14.md:162`).
- The live-code map: four fresh readers, run wf_49763b8f-4e4. Every line cited below comes from their path:line reads, CHECKED by them. The lander re-reads before merging.

## The machine, in one sentence
Every seat's CLAUDE.md becomes its core plus a short by-path block. Every seat starts a fresh session at a task boundary instead of resuming. One lap goes out as N pieces at once and comes back through one lander and one ring.

## The pieces (all dispatched together; each builder owns its files and nothing else)

**Piece 1, C: core intake for every seat** (main.rs, intake functions only)
- New `seat_core(seat) -> Option<String>`, beside `room_brief_at` (main.rs ~4367), using the same three-tier lookup. It returns None when the core is missing, empty or whitespace-only.
- The switch goes in the CALLERS, never inside `assemble_intake_for`: source-text tests split that body (7087, 29803).
- **Bundling (piece 1 owns `tauri.conf.json`):** one resource line per core, `"brief/core/main.md": "core/main.md"`, the same for `third_place.md` and `builder.md`. `tauri.conf.json:32-36` bundles named files one by one; without the lines an installed build has no cores and silently falls back to full. The test: every `brief/core/*.md` in the repo has a resource line.
- Callers: `librarian_intake` (11187), `third_place_intake` (8720), `main_intake` (8455), `intake_with_map` (7194), and `prepare_sibling_dir` (4277). That covers both builder writers (4283 and 7262/7308). Changing only one means a builder reverts on its first resume.
- Each check is an early return, before the light branch (3343-3358, 11190).
- Core mode is `shelf_stamp` + core + the by-path block. Builders keep `map_pointer_section`. Skip `builder_floor_for` on the core path (4967): it keys on the strict brief's headers.
- `warm_resume_brief` gets no capture append on the core path.
- **Kill switch:** `"intake": "core" | "full"` in `~/.consonance.json`, default `core`. `full` is today's bytes, unchanged.
- Fallback: core None means today's assembly, plus one board line. Keep the refusal when LIBRARIAN.md or THIRD_PLACE.md is missing (11360, 11312).
- Tests:
  - core present: the intake starts with stamp+core, is under 12 KB, and carries no BOOT body;
  - core None: byte-identical to today;
  - `full`: byte-identical to today;
  - the stamp test at 11067-11071 still holds.

**Piece 2, O: fresh sessions at a task boundary** (main.rs: spawn and exit functions only)
- **Fixed ids stay.** MAIN_SID, LIBRARIAN_SID and THIRD_PLACE_SID do not change; tests pin them (8572-8574, 22239-22244, 12729).
- A fresh start moves the old jsonl aside with the existing `.orphaned` rename (8101-8113), then starts `--session-id` on the same id. Nothing is deleted.
- A **retire marker** in `data_dir()` decides fresh against resume in `spawn_librarian` (11374), `spawn_main` (11431) and the Third Place spawn (11332). Today these resume whenever the jsonl exists.
- **Crash recovery keeps `--resume`** (12518-12535). `on_pane_exit` (12521) never writes the marker.
- **Builders:** same letter, new session. A replacement session inherits the retiring pane's letter (letters.json 4504, `pane_letter` 4643). Letters never recycle (4496-4503), so a new letter per task would run them out.
- Core seats skip the migrate-tail branch (11370-11372, 18472-18481). Otherwise a fresh seat gets a tail appended on top of its core.
- `CONSONANCE_PANE` (1493) and the cwd folder names stay. The ledger's seat series and the cwd suffix tests in `precompact-preserve.js:86-110` and `sessionstart-body.js:67-72` depend on them.
- **The trigger** that writes the marker, with no size number:
  - a builder retires when its hand-back ring lands;
  - the chair and librarian retire at lap close;
  - the Third Place retires at the end of its sitting.
- **The trigger's hook point:** today's hand-back hook `cut_at_handback_after_ring` (:17447) is called only in `pane_call_librarian_exec` (:18166). Piece 2 adds the retire call in `pane_call_chair_exec` (:18042) too, after delivery. A hand-back `call_chair` is told from a question the way `cut_at_handback.rs` `at_ring` tells it for `call_librarian` today; reuse that, do not write a second detector. **Retire wins over the L218 cut:** if both would act on one ring, skip the cut (the session is ending anyway).
- Tests: update the source-shape tests at 5996-5998, 6148-6150 and 7759-7760 in the same commit, and the ordering-trap text at main.rs:7698 and "the ONLY writer" at :8101 (a fixed-seat rename is a second writer), and the hook count of 2 at :17609 (it becomes 3, or the test names both functions). Add tests for:
  - marker present: no `--resume`, and the jsonl is renamed;
  - crash: `--resume`;
  - the letter is inherited.

**Piece 3, B: fan-out dispatch, collect once** (lap_holders.rs, mcp.rs station and debt gate, lap-row.js; GATES.md text)
- New holder value `fanout` (lap_holders.rs 158-174, 214-222). Teach it to every holder reader, or the lap draws nothing (lap-row.js:155-157 records that failure): `tools/lap-row.js` `STATIONS` (:175), `ui/chain-indicator.js` `holderArrow` (:335-357), `tools/chain-status.js`, `tools/baton-wake.js`. (The old cite lap-row.js 886-918 was `deliveryStation`, the wrong function; E's read.) Under it:
  - every `chair_inject` for that lap passes the station gate;
  - **the lander's `call_librarian` passes too** (`required_station` maps it to `panes`, mcp.rs:831; `station_allows_for_lap` checks holder equality, lap_holders.rs:217). Without this, the whole-machine test's step 3 is refused;
  - the debt gate does not fire (mcp.rs 203-245, 593-595, 979-995);
  - no early finisher can freeze the chair.
- Builders hand back by FILE, plus `call_chair` (which has no station gate, mcp.rs:708). **MAIN does not answer each builder ring**: it collects, and acts once all N are in (the wait-for-all-outputs rule). That keeps the hub at about one turn per lap, not N. No new verb and no fifth ADDRESS_TABLE row: the test pins len 4 (main.rs:24232-24237).
- **Only the lander's ring carries `BASE:`.** The map gate is checkout-wide (mcp.rs 1055-1084), so builders' own rings carry none.
- Both ledgers name the same lap id: LAP.md and lap.jsonl (tier-gate.js 253-262).
- Hooks are installed copies, so the lander runs `dev/shell/install.ps1` (GATES.md 476-480).
- Tests: one per rule changed. The `fanout` holder passes N injects and the lander's `call_librarian`; the debt gate is silent under `fanout`; the map gate ignores a ring without BASE; each of the four holder readers draws `fanout`. Update `pane_call_chair_exec`'s body tests (main.rs:24289, :24303) in the same commit.

**Piece 4, E: no build. E reads this plan against the live code before dispatch** (the room-catches-itself read, part of planning, not a test)
- The wake gate stays as it is, ruled by the librarian at 06:0x under the captain's reins. It gates only the librarian, only its first ring after a wake, refuses only on D and warns on L (GATES.md:218-252). What it makes the seat read is today's note plus D's newest handoffs: 44,436 B measured (`wc -c`), about 11k tokens, once per wake. That is the state a core cannot carry, and the gate exists because a ring was built on a grep (2026-11-13). Not the 81 KB the dispatch reader guessed.

**Piece 5, the seats themselves: their cores** (room files, no code; each seat writes its own)
- The chair writes `brief/core/main.md`. The Third Place writes `brief/core/third_place.md`, at his word. **A** drafts one shared `brief/core/builder.md` for all letters, and B, C, E, O and P each read it once.
- The librarian's core exists (`exo_memory/librarian/core.md`).
- Each core must:
  - stay under 10 KB;
  - carry the seat's verbs and who it rings;
  - carry the hand-back contract, or the path to COMMITTEE.md and BUILDING.md;
  - name `brief/<SEAT>.md` for the full rules;
  - **never contain a `Built ` line** (stamp test) **or `YOUR OWN MAP`** (map-carry audits, 5873-5874 and 6780-6781).

**Piece 7, E: the falsifier's instruments, built and run BEFORE the landing** (tools only; added after E's read, which found no instrument for any half)
- `tools/usage-median.js` from `handback/p-libcore-probe-E_2026-12-14_evidence/libhours.cjs`: median and mean context per request (in + cache_create + cache_read, never `ctx_size`, which is the window size) per seat and across all seats, for a given window, from `usage-ledger.jsonl`.
- **Tonight's baseline, fixed now:** the window is 2026-12-14T06:00Z to the landing commit's time; all seats count, the Third Place included. E runs it and commits the figure to its hand-back before P lands.
- **The "kept before" baseline:** refusals per seat for the same window from each gate ledger (`dispatch, push, send, sources, tier, wake, delete`-gate.jsonl). Without it the self half cannot fire.
- Stays a judgment, said plainly: "an attribution error" is scored by hand with a probe like L367's; "a break no builder could have caught" is P's and the librarian's call, with fix rounds counted from lap.jsonl `chain` rows (`dispatched` after `handbacks-in` for the same lap), which P's landing writes.
- Tests: the median on a three-row fixture; a row with no usage is skipped, not counted as zero.

**Piece 6, P: the landing and the whole-machine test**
- One merge of pieces 1, 2, 3 and 7 and one install, plus the hooks through `install.ps1`. The full cargo set and the full JS set run.
- Then **one app restart on L**, the one that is owed: only when handoff-check shows no L row owed but his and D's.
- **The whole-machine test, the only test of the system:**
  1. every seat opens on its core: its CLAUDE.md is under 12 KB;
  2. each seat's first request is under 40k tokens, read from `usage-ledger.jsonl`;
  3. one small real lap runs through `fanout`: two builders hand back, and P rings the librarian once;
  4. a builder's hand-back retires it, and its next wake is fresh with the same letter;
  5. `"intake": "full"` brings today back.
- Then he looks: the last check is his.

## Seams (the contracts between pieces; agreed here, not at merge)
- **1 ↔ 2:** both edit `spawn_*`, `warm_resume_brief` (:7294, called by `resume_pane` :8104) and `resumed_intake` (:7258). Piece 1 owns only the intake content; piece 2 owns the resume decision and the rename. A function both touch is merged by P in that order.
- **1 ↔ 5:** the core file paths are `brief/core/<seat>.md`, and `exo_memory/librarian/core.md` for the librarian. A core under `brief/` is bundled ONLY through its own `tauri.conf.json` resource line, which piece 1 adds; the librarian's is read from the repo. (Corrected after E's read: the first form said all of `brief/` was bundled, which is false.)
- **2 ↔ 3:** retirement is triggered by the hand-back ring landing. Both pieces edit `pane_call_chair_exec` (:18042): piece 3 owns its gate and body, piece 2 adds the one retire call after delivery. P merges 3 then 2.
- **3 ↔ install:** piece 3's hook changes are installed in P's one `install.ps1` run.

## Not in this lap
- The `hand_on` runner (G2): the research puts it last, and `fanout` gives one lap without it.
- Any usage or compaction number (SHELL_SOFT_CEILING, LIGHT_OPTIONAL_CAP, HARNESS_CLAUDE_MD_CHAR_CAP).
- Deleting any transcript.

## Open, his
1. ~~The wake gate~~: ruled by the librarian 06:0x, kept as is (piece 4).
2. **Builders as fresh sessions per task:** taken as yes from his 05:22 and 05:44. The `full` switch undoes it.
3. **The Third Place carves its own core:** it offered "at his word".

## Folded after E's read (`handback/p-onelap-read-E_2026-12-14.md`, 38d071f52), 06:4x
- E's five: the holder readers (piece 3), bundling (piece 1, seam 1↔5), the lander's ring under `fanout` (piece 3), the hook point in `pane_call_chair_exec` (piece 2, seam 2↔3), the instruments (new piece 7). Plus the moved line (11331 → 11332), the two unnamed seam functions, the unlisted tests, the hub cost and the cut-vs-retire order.
- D: `"intake": "core"` is the default, so D's seats change on D's next install; with the resource lines the cores ship. inferred, E's: on D the wake gate's 44 KB read is paid once per lap, since the librarian wakes fresh at each lap close. Accepted.
- Checked by the librarian, varied: `tauri.conf.json:30-36` lists named files; `pane_call_chair_exec` at :18042; `required_station` maps `call_librarian` to `panes` (mcp.rs:829-833).

## Falsifier (registered before dispatch)
- **The cost half fails** if, over the first full night after landing, median tokens per request across all seats are not at least halved against tonight's, from `usage-ledger.jsonl`.
- **The self half fails** if, in the first week, any seat:
  - makes an attribution error;
  - cites a path it did not open;
  - or breaks a standing limit or a gate it kept before (O's falsifier, `handback/p-libcore-review-O_2026-12-14.md`).
- **The one-lap half fails** if the whole-machine test finds a break that no builder's own check could have caught, and that break costs more than one fix round.
