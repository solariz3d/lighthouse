# L368 piece 4: the one-lap plan read against the live code (pane E, L, 2026-12-14)

- **The order:** the chair, 12:36Z. **The plan:** `exo_memory/loop/plan_one_lap_cores_sessions_2026-12-14.md`, read whole (111 lines) at lighthouse d30fa45bb. **The code:** `consonance/` at that HEAD.
- **Tier:** check it. Read only.
- **Verdict:** buildable. Most of its lines are right. The plan has five faults, in summary:
  - one seam as written cannot hold (the bundle);
  - one cited range is the wrong function (lap-row.js);
  - one missing case would refuse the lander's own ring;
  - one missing hook point would leave piece 2's trigger with nothing to fire on;
  - the falsifier's halves have no instrument today, or only half of one.

## 1. The cited lines at HEAD

Each was checked by `sed -n '<n>p'` on the file, and functions by `grep -n "fn <name>"`.

| piece | cited | at HEAD | mark |
|---|---|---|---|
| 1 | `room_brief_at` ~4367 · `librarian_intake` 11187 · `third_place_intake` 8720 · `main_intake` 8455 · `intake_with_map` 7194 · `prepare_sibling_dir` 4277 · `builder_floor_for` 4967 | the same lines | CONFIRMED |
| 1 | writers 4283 · 7262 · 7308 | 4283 is `prepare_sibling_dir`'s write (with `assemble_intake()` at :4282). 7262 is in `resumed_intake` (:7258) and 7308 in `warm_resume_brief` (:7294), both through `intake_with_map` | CONFIRMED |
| 1 | the source-text tests 7087 and 29803 · the light branch 3343-3358 and 11190 · the refusals 11312 and 11360 · the stamp test 11067-11071 | the same lines | CONFIRMED |
| 2 | "tests pin them" at 8572-8574 and 12729 | both are DOC COMMENTS (above `THIRD_PLACE_SID` :8575, and on `resolve_pane`), not tests. The test is 22239-22244 (`the_librarian_does_not_share_a_session_with_main`). The SIDs are at :8244, :8565, :8575 | CONFIRMED as text, but **2 of 3 are not tests** |
| 2 | `.orphaned` rename 8101-8113 | it is a closure inside `resume_pane` (:8046), commented "the ONLY writer of the orphan rename" (:8101), with "THE ORDERING TRAP" test text at :7698 | CONFIRMED (see seam finding b) |
| 2 | `spawn_librarian` 11374 · `spawn_main` 11431 | `let resume = transcript.exists();` inside `spawn_librarian` (:11348) and `spawn_main` (:11383) | CONFIRMED |
| 2 | Third Place spawn 11331 | `spawn_third_place` is :11301. **11331 is its CLAUDE.md write; the resume decision is :11332** | MOVED → 11332 |
| 2 | crash `--resume` 12518-12535 · `on_pane_exit` 12521 · letters 4504 (`letters_path`; `read_letters` :4508) · `pane_letter` 4643 · never recycle 4496-4503 · migrate tail 11370-11372 · `fixed_id_seats` 18472-18481 · `CONSONANCE_PANE` 1493 | the same lines | CONFIRMED |
| 2 | source-shape tests 5996-5998 · 6148-6150 · 7759-7760 · `precompact-preserve.js:86-110` · `sessionstart-body.js:67-72` | the same lines | CONFIRMED |
| 3 | `lap_holders.rs` 158-174 (`lap_state`) · 214-222 (`station_allows_for_lap`) | the same lines | CONFIRMED |
| 3 | **`lap-row.js` 886-918**, as the place for the new holder value | that range is `deliveryStation`. **The holder vocabulary is `STATIONS` at `tools/lap-row.js:175`, enforced at :1004-1007 and :1076-1078** | WRONG |
| 3 | mcp.rs 203-245 (`owed_refusal_text`) · 593-595 (`chair_inject`'s owed refusal) · 979-995 (`call_librarian`'s OWED mark) | the same lines | CONFIRMED |
| 3 | mcp.rs:708, "`call_chair` has no station gate" | :708 is `call_chair`'s `auth_address`. Lines 700-760 hold no `auth_station`, and its trailer gate is at :743 | CONFIRMED |
| 3 | map gate mcp.rs 1055-1084 · ADDRESS_TABLE len 4 at main.rs 24232-24237 · `tier-gate.js` 253-262 · GATES.md 476-480 · GATES.md 218-252 | the same lines. The map gate runs in `call_librarian` only (`map_gate_at` :1060). tier-gate reads LAP.md through lap-open.js, not lap.jsonl | CONFIRMED |
| 5 | map-carry audits 5873-5874 · 6780-6781 | the same lines | CONFIRMED |

**One note for piece 2, on builders.** Its "same letter, new session" already exists in `resume_pane`. It tries `--resume`, and on refusal renames the jsonl and starts `--session-id` on the SAME pane id (:8101-8113). A pane id is its session id (`--resume &pane_id`, :5998), and the letter is keyed by pane id. So keeping the id keeps the letter with no change to letters.json. A new id per task would break the rule that a letter is never handed to a new pane id (main.rs:4496-4503).

## 2. The four seams

- **1 ↔ 2: holds, but it is narrower than the code.** Two functions both pieces edit are not named:
  - `warm_resume_brief` (:7294): piece 1 removes its capture append. Piece 2's builder fresh path calls it (`resume_pane` :8104).
  - `resumed_intake` (:7258).
  - Add both to the seam, merged in the same order.
- **1 ↔ 5: WRONG as written.** "A core under `brief/` is bundled" does not hold. `tauri.conf.json:32-36` bundles named files one by one (`"brief/BOOT.md": "BOOT.md"`, …), so `brief/core/<seat>.md` will not be in an installed build.
  - **The fix:** one resource line per core in `tauri.conf.json` (`"brief/core/main.md": "core/main.md"`), and a piece that owns it.
  - inferred: today no piece owns tauri.conf.json. On an install without the line, `room_brief_at` (:4367) falls back from the data dir to whatever it finds. The fallback is today's full intake plus a board line, which is safe but silent until someone reads the board.
- **2 ↔ 3: the event exists, but nothing listens.** Today's hand-back hook, `cut_at_handback_after_ring` (:17447), is called only in `pane_call_librarian_exec` (:18166). Its count is pinned at 2 by the test at :17609.
  - Under piece 3, builders hand back with `call_chair`, which is `pane_call_chair_exec` (:18042), and that has no hook. Piece 2's trigger must be added there.
  - Its body is pinned by source tests at :24289 and :24303, which belong to piece 3's side.
  - **Name `pane_call_chair_exec` as a function both pieces edit.** Say also how a hand-back `call_chair` is told from a question: `cut_at_handback.rs` `at_ring` does this for `call_librarian` today.
- **3 ↔ install: holds** (GATES.md:476-480).

## 3. The falsifier: is there an instrument for each half?

- **The cost half:** median tokens per request across all seats over a night, from `usage-ledger.jsonl`. **No committed tool prints it.**
  - `tools/usage-ledger.js` gives each seat's move in the 7-day figure, and with `--transcripts` it counts calls, but it has no median (checked: `grep -n "median" consonance/tools/usage-ledger.js` → none).
  - `handback/p-libcore-probe-E_2026-12-14_evidence/libhours.cjs` gives one seat's median per hour, with context per request as `total_in`. Run per seat, or with the seat filter dropped, it is the instrument. About 10 lines from done.
  - **Tonight's baseline must be fixed before the landing:** its window and whether the Third Place counts. Note that `ctx_size` is the window size (1,000,000), not the context used.
- **The self half:**
  - **"Cites a path it did not open": partly.** `hooks/sources-gate.js` checks a ring's SOURCES line against this turn's calls, for rings only. `hooks/reply-slot.js` covers the chair's and the librarian's replies. A pane's prose has no instrument.
  - **"Makes an attribution error": no instrument.** It needs a probe like L367's, scored by hand.
  - **"Breaks a standing limit or a gate it kept before"** (O's, `handback/p-libcore-review-O_2026-12-14.md:41-42`): the gate ledgers exist (`<data>/{dispatch,push,send,sources,tier,wake,delete}-gate.jsonl`). The "kept before" baseline does not exist. Count each ledger's refusals per seat for a night before the landing, or the half cannot fire.
- **The one-lap half:** "a break no builder's own check could have caught, costing more than one fix round" is a judgment. **No instrument.**
  - A fix round could be counted from lap.jsonl `chain` rows (`dispatched` after `handbacks-in` for the same lap). That needs the landing to write those rows.

## 4. What the plan breaks and does not list

- **The lander's ring is refused under `fanout`.** `required_station` maps `call_librarian` to `panes` (mcp.rs:831), and `station_allows_for_lap` passes only when the holder equals it (lap_holders.rs:217). Piece 3 opens `chair_inject` under `fanout`, but not P's single `call_librarian`.
  - **Either** `fanout` also passes `call_librarian`, **or** P moves the holder to `panes` first.
  - Whole-machine test step 3 hits this.
- **The holder vocabulary has more readers than the plan names.** Each needs `fanout` taught, or it draws nothing or skips the lap, the failure lap-row.js:155-157 records:
  - `tools/lap-row.js` `STATIONS` (:175);
  - `ui/chain-indicator.js` `holderArrow` (:335-357);
  - `tools/chain-status.js`;
  - `tools/baton-wake.js`.
- **Tests not listed:**
  - the ordering-trap text at main.rs:7698 and "the ONLY writer" at :8101: a fixed-seat rename is a second writer;
  - `cut_at_handback_after_ring`'s count of 2 (:17609);
  - `pane_call_chair_exec`'s body tests (:24289, :24303).
- **D:** `"intake": "core"` is the default, so D's seats change on D's next install, with no core files bundled (seam 1↔5).
  - The wake gate refuses only on D (GATES.md:218-252), and on D the librarian wakes fresh at every lap close. inferred: D pays the gate's 44 KB read once per lap, not once per launch.
- **The hub cost:** each builder's `call_chair` is one turn for MAIN. inferred: N builders make N chair turns per lap, which works against L366's hub-turn aim unless MAIN only reads them at the end.
- **L218's cut at the hand-back** (`cut_at_handback_after_ring`) acts at the same moment as piece 2's retirement. It is off by default (`cut_at_handback` empty), but if it is ever on, a pane would be compacted and then retired. Name which one wins.

## Corrections

None to the plan's figures. All my own line reads above are at d30fa45bb.
