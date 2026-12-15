MAP LINE: E read retire.rs, cut_at_handback.rs, main.rs (the lap-close watches, the three ring executors, harmonia_call_librarian_exec, last_request, keep-warm), sessionstart-body.js and sessionstart-pinned.js at e84804ea7 (the worktree has no diff there).
- (b) Harmonia's landing ring passes `is_handback_ring`, but it goes through `harmonia_call_librarian_exec` (main.rs:19498), which never calls a retire. The smallest change is to mark there, after the Refuse check and before the queue return (:19519), and let Harmonia's watch respawn on the marker (:12122).
- (c) The app already reads each seat's last-request context from its transcript tail, `last_request` (main.rs:16998) via `close_small_tail` (:18342). It showed MAIN 80,466 and LIB 88,089 at 10:11Z.

# L380, E: the map of the retire paths (read only)

Packet: `exo_memory/loop/packet_l380_retire_map_E_2026-12-15.md` (1af3e4ca9). Tier: check it. Base: `C:/Consonance/lighthouse` e84804ea7.
- checked: `git diff --quiet e84804ea7 -- consonance/src-tauri/src consonance/hooks` → no diff, so every line number below holds at BASE.

## First, against the decided shape (the permission to refuse)

Three findings. One refuses a decided premise (item 3 for the chair); the other two add to the shape.

1. **"The chair has `exo_memory/pinned/main.md`" is false at a fresh start.**
   - `consonance/hooks/sessionstart-pinned.js:8` says it serves only `compact` and `resume`: "A startup is not served: the intake (CLAUDE.md) carries a start". The filter is :101-102.
   - checked: `grep '"seat":"main"' C:/Consonance/data/sessionstart-pinned.jsonl` (today) gives rows only at 06:33:28 (resume), 07:45:54 (compact) and 09:30:11 (resume). There is **none at MAIN's fresh starts 07:47:12Z and 09:59:08Z**.
   - When it is served it is cut: `"bytes":4574,"shown":2000,"cut":true` (cap `CAP = 2000`, sessionstart-pinned.js:43). The file is now 6,803 B (`wc -c exo_memory/pinned/main.md`).
   - What a fresh chair gets is a pointer only: `instances/main/CLAUDE.md:90` "**My carry:** `exo_memory/pinned/main.md`".
   - checked: the fresh chair since 09:59:08Z never opened it. `grep -a -o '…pinned…'` over its live transcript finds one call, at line 289, and it is an append (`cat >> exo_memory/pinned/main.md`), not a read.
   - Harmonia has no carry file: `"seat":"harmonia" … "code":"ENOENT"` at 09:18:20 and 09:30:22.
   - **So item 3 needs a piece:** serve the carry at `startup` for the fixed seats, and raise the cap for the chair, or put it in the intake. Without that, a 150k retire wipes the chair's mid-lap state.
2. **"After their own ring out": no such signal exists** (see d). The other four conditions all exist, and the cut and the lap-close tick already combine them. I recommend dropping the ring-out condition rather than building it, and making the carry (1) the guard instead.
3. **Harmonia retiring at each landing does not bound its size.**
   - checked: Harmonia's ledger rows (seat `4a000000`, node one-liner over `usage-ledger.jsonl`) by session:

     | session | requests | first | max |
     |---|---|---|---|
     | 06:30-07:45:54 | 78 | 51,066 | 147,598 |
     | 07:45:54-09:29:50 | 123 | 51,229 | **213,702** |
     | 09:29:50-09:59:08 | 79 | 105,688 | 192,084 |

   - The 213,702 session held **one** landing (L378: one call_librarian in attic `…20261215-035908-643.jsonl` before L379's).
   - Per landing is right and small, but on its own it would not have stopped tonight's 213k. Give Harmonia the same 150k line at a safe turn end, on the watch it already has.

One more, found on the way, which matters for (b):

4. **A hand-back that is QUEUED never retires its builder.**
   - `pane_call_chair_exec` returns the queued reply at main.rs:19273, before its retire at :19285. `pane_call_librarian_exec` does the same at :19420, before :19438.
   - checked, my own: L379 piece 3's ring was queued ("queued for 0c0c0c0a — stamp=working"; the board row `QUEUED -> 0c0c0c0a (2 waiting, stamp=working): L379 piece 3, E's read…`).
   - `awk '$1>=1797326992' persist.log | grep -c "retire pane=a2122153"` → **0**, and this seat is still on that session.
   - Harmonia's exec has the same shape (:19519), so a landing retire put after delivery would miss every landing rung while the librarian is busy.

## a. Today's retire triggers

**retire.rs** (BASE):
- `mark` :25;
- `unmark` :34;
- `is_handback_ring` :47 (it is `cut_at_handback::at_ring(true, text)`, which is `is_handback`, cut_at_handback.rs:70-73: any word containing `handback/` and ending `.md`);
- `on_spawn` :64 (consumes the marker and moves the transcript to the attic);
- `LAP_CLOSE_SETTLE_MS = 60_000` :82;
- `filed_after` :108.

**main.rs.** The packet's ~11997-12015 is off by about 20:
- `lap_close_tick` is at **11909**;
- the fixed-seat watch, `start_fixed_seat_lap_close_watch`, is at **12018**: it marks at :12040, marks and respawns at :12043-12045, and `fixed_seat_respawn_fresh` is at :12053;
- Harmonia's watch, `start_harmonia_lap_close_watch`, is at **12106**: the trigger is `filed_after` at :12122 and the mark at :12123, it waits for Ready at :12124, and `harmonia_respawn_fresh` is at :12134.
- The watches start at :11887 (Harmonia), :12200 (LIB) and :12269 (MAIN).
- `retire_on_spawn` (:7894) runs at every fixed seat's spawn: :11822, :11880, :12192 and :12261.

**What retires MAIN, LIB and Harmonia now: only a lap close.**
- That is a `chain: filed` row newer than the seat's session, settled 60 s, with no later lap open.
- MAIN and LIB respawn when they are Ready with an empty inbox and the app is not leaving (`lap_close_tick` :11909-11919). Harmonia respawns when it is Ready.
- A marker left from that sitting is consumed at the next spawn.
- No ring retires a fixed seat: `retire_after_ring` returns early on `fixed_seat_cwd(&pane).is_some()` (:18538), which lists MAIN, LIB, third place and Harmonia (:13367-13374).

**Did it fire after L379's filed row? Yes, all three.**
- checked: `grep -n '"L379"' C:/Consonance/data/lap.jsonl` → row **4205** `{"lap":"L379","stage":"chain","chain":"filed",…,"at":1797328684724,…}` (09:58:04.7Z). The L380 open is row 4206, at 1797329322198, which is after it, so nothing held it.
- checked: `awk '$1>=1797326980' persist.log | grep "retire pane="` →
  ```
  1797328748 retire pane=0c0c0c0a-… -> fresh on the same id; transcript …\C--Consonance-instances-main\0c0c0c0a-….jsonl   (09:59:08Z)
  1797328748 retire pane=4a000000-… -> fresh on the same id; transcript …\C--Consonance-instances-harmonia\4a000000-….20261215-035908-643.jsonl
  1797328774 retire pane=0c0c0c0b-… -> fresh on the same id; transcript …\C--Consonance-instances-librarian\0c0c0c0b-….jsonl   (09:59:34Z: it waited for idle)
  ```
  That is 63 s after the filed row, the 60 s settle plus a 5 s poll.
- checked, the board, `tail -c 20000000 board.jsonl | grep -a -o '"text":"[^"]*retired at lap close[^"]*'`:
  - "the chair retired at lap close (L379 filed): started fresh; its thread is in the attic"
  - "Harmonia retired at lap close (L379 filed): …"
  - "the librarian retired at lap close (L379 filed): …"
  - The 07:45 to 07:47Z retires were the same path, for L377 ("… (L377 filed)"). This answers piece 3's open question about what retired the fixed seats then.
- checked: `ls -la C:/Consonance/data/retire/` → empty; every marker was consumed.

## b. The builder hand-back retire path, and Harmonia

**Builders.**
- `retire_after_ring` (main.rs:18531) is called after a **delivered** ring in `pane_call_chair_exec` (:19285) and `pane_call_librarian_exec` (:19438). It is also called on the fanout-held arm (:19256) and by graph.rs at :703, :735, :741 and :747.
- It writes the marker at :18546.
- It waits for the turn to end with `cut_at_handback::poll`, then `retire_respawn` (:18600). It withdraws the marker with `unmark` (:18575) if a later turn begins first.
- Not on a queued ring: finding 4 above.

**Does Harmonia's landing ring pass `is_handback_ring`? Yes.**
- checked: its last three call_librarian texts, from the attic (`grep -a -o '"name":"mcp__consonance__call_librarian","input":{"text":"…'`), all carry `exo_memory/handback/p-l37x-land-R_2026-12-15.md` as a whitespace-bounded word. Examples: "L379 landing (Harmonia): hand-back at exo_memory/handback/p-l379-land-R_2026-12-15.md (blob a34d5ab…" and "L377 landing (Harmonia): exo_memory/handback/p-l377-land-R_2026-12-15.md (lighthouse …".
- checked, a JS port of `is_handback` (split on whitespace, backtick, parentheses, comma and semicolon; a word containing `handback/` that ends `.md` after trimming `.`/`:`) → true, true. A control, "L379 landed; nothing to file", → false.

**Where Harmonia is excluded today.** Its ring never reaches a retire at all:
- Harmonia's mount routes to `harmonia_call_librarian_exec` (main.rs:19498; dispatched at :21847), not to `pane_call_librarian_exec`. That exec calls no retire, cut or watch.
- If it did reach `retire_after_ring`, it would be refused twice: once by letter (`read_letters` finds no `[harmonia:HAR]` letter, :18536), and once by `fixed_seat_cwd(&pane).is_some()` at :18538.
- A test pins the separation: `harmonia_retires_at_lap_close_by_the_ledger_and_not_by_a_ring` (main.rs:32394, mod `harmonia_tests` :32295). It asserts `pane_call_chair_exec`, `pane_call_librarian_exec` and `retire_after_ring` never name HARMONIA. A change inside `harmonia_call_librarian_exec` and Harmonia's watch keeps that test green. Its *name* stops being true, so amend it by name, with the rule change stated.

**The smallest change.**
1. In `harmonia_call_librarian_exec`, after the `RingDoor::Refuse` return (:19506-19510) and **before** the queue return (:19519):
   ```
   if retire::enabled(cfg) && retire::is_handback_ring(text) { retire::mark(&data_dir(), HARMONIA_SID, "landing ring") }
   ```
   - A refused ring (librarian not awake) marks nothing.
   - A queued ring still marks.
2. In `start_harmonia_lap_close_watch` (:12122), let the trigger be `filed_after(…)` **or** `retire::marker_path(&data_dir(), HARMONIA_SID).exists()`. The Ready wait (:12124) and `harmonia_respawn_fresh` (:12134, which consumes the marker through `retire_on_spawn`) stay as they are.
   - This keeps the L374 principle in that function's comment: the retire does not depend on where the ring goes or whether it is delivered.
   - inferred: the ring is a tool call inside Harmonia's turn, so Ready, Harmonia's own Stop stamp, comes only after the turn that rang has ended. The same reasoning is at :18486.

## c. Where the app reads the last request's context per seat

- **The app, from the transcript:**
  - `struct LastRequest { started_ms, context }` is at main.rs:16972. `context` is input + cache_read + cache_creation of the last non-sidechain request.
  - It is read by `last_request(jsonl)` (:16998) over the last 4 MiB (`KEEP_WARM_TAIL_BYTES`, :16923) of the pane's transcript.
  - The path comes from `PaneTranscripts` (:16928, filled by `start_tailer` :3011), and `close_small_tail` (:18342) is the helper.
  - Two callers already do it: the cut, `tail.as_deref().and_then(last_request).and_then(|l| l.context)` at :18499, against `DIAL = 100_000` (cut_at_handback.rs:22); and keep-warm (:17364).
  - The board figure the packet points at ("near 17249") is `keep_warm_row` at **:17251**, fed from :17364.
  - checked that the tail covers the fixed seats: board rows "keep-warm -> 0c0c0c0a (main) · 45 min … · context 81921 tokens" and "keep-warm -> 4a000000 (harmonia) · 47 min … · context 180082 tokens".
- **Live values**, two sources that agree:
  - checked, the ledger: `grep '"seat":"0c0c0c0a"' C:/Consonance/data/usage-ledger.jsonl | tail -1` → 10:11:02.889Z, in+create+read **80,466**; `…"0c0c0c0b"…` → 10:11:03.688Z **88,089**.
  - checked, the transcript: the last non-sidechain `usage` row of each live transcript → MAIN 10:11:02.529Z **80,466**, LIB 10:11:03.303Z **88,089**.
  - The app's reader is the transcript one. The ledger is written by the status line, not read by the app.

## d. The safe-turn-end signal

What exists, each already used by a retire or the cut:

| condition | where |
|---|---|
| **turn ended / idle** | `pane_state(&PaneEmus, sid).0 == PaneGate::Ready`: `pane_state` at main.rs:14866, `enum PaneGate` at :13916. Read at :12034 (fixed watch), :12124 (Harmonia) and :18503 (the cut). It is the seat's own Stop stamp (comment :11900). |
| **no tool running in the background** | `cut_at_handback::open_background_tasks(jsonl)` (cut_at_handback.rs:110): the background ids a transcript started and has not seen end. Used at main.rs:18498 and decided in `after_turn` (cut_at_handback.rs:88-99). |
| **nothing waiting to be delivered** | `app.state::<Inbox>().depth(sid)` (:12035). |
| **the app is not leaving** | `LEAVE_PHASE != LEAVE_IDLE` (:12036). |
| **a later turn began after a moment** | `cut_at_handback::later_turn_began(jsonl, ring_ms)` (cut_at_handback.rs:235). |
| **"this seat's own ring went out this turn"** | **none exists.** No per-seat ring-out stamp is kept. `librarian_call_exec` (:19109) and `chair_inject_exec` (:18957) write only board rows (`chair_audit`), and nothing in the app reads them back per seat. The nearest that could be built is a scan of the last finished turn in the tail for a ring tool_use. inferred: for the chair that is a weak proxy, because it dispatches many times inside one lap. |

The size line is therefore `lap_close_tick`'s gate plus two reads that exist (context and open tasks). The shape is in f.

## e. Harmonia's restore

- **What a fresh Harmonia wakes with:**
  - its intake, `harmonia_intake()` (main.rs:11854): the shelf stamp plus `brief/core/harmonia.md` (5,352 B) as the core brief. `instances/harmonia/CLAUDE.md` is 11,016 B.
  - No [restore]: that is librarian-only, `isLibrarianCwd` (sessionstart-body.js:70) at :237.
  - No pinned carry (ENOENT above).
  - Its core says, at harmonia.md:9, "It starts fresh at each lap close: what the next landing needs goes in the hand-back and the map line".
  - Its map exists (`exo_memory/map/R.md`, 6 lines, one per landing), but the intake names it only as "this seat's map" (CLAUDE.md:80), not by path.
- **Is it enough to land the next hand-back? It has been, once.**
  - checked: the Harmonia started fresh at 07:45:54Z (L377 lap close) landed L378, 34 commits, pushed 9ced146da (map R.md line "L378 landing on L, pushed main 9ced146da (push-gate allow 09:15:38Z)").
  - Each landing's inputs come in the ring and the builder's hand-back: branch, sha, tier, tests.
  - What it lacks fresh is anything about a lap still in progress, which matters only if it is retired mid-landing. Per-landing retirement avoids that by construction, since the landing is finished when it rings.
  - Two small gaps for the words: name `exo_memory/map/R.md` by path in the core, and say which reds are standing. The standing two (`every_chair_verb_authenticates` and the intake-light row) live only in old hand-backs.
  - inferred: if Harmonia also gets the 150k line (finding 3), a mid-landing retire becomes possible. Its gate must then be Ready with no background task, so a running cargo blocks it. Even so, a fresh Harmonia could wake between the merge and the push. To avoid that, apply the size line to Harmonia only at a landing ring.

## f. A proposed split for the build (disjoint by file, or by function within main.rs)

No lap ids or room paths in any code, comment, test name or CHANGELOG line.

| builder | owns | change | tests it touches |
|---|---|---|---|
| **C** | `consonance/src-tauri/src/retire.rs` | pure functions: `pub const FRESH_LINE: u64 = 150_000`; `fresh_line_due(context: Option<u64>, line) -> bool` (None → false, never a guess); `landing_marks(enabled, text) -> bool` (= enabled && is_handback_ring) | new, in `retire::tests` (:141): over/at/under the line, None, a landing text, a non-hand-back text |
| **C** (JS, separate from Rust) | `consonance/hooks/sessionstart-pinned.js` + `.test.js` | serve `startup` for the fixed seats (main, librarian, harmonia), so a retired chair wakes with its carry; raise or lift the 2,000 cap for `main`, or hand the carry whole | `sessionstart-pinned.test.js` (startup served for a fixed seat, still not for a builder) |
| **O** | main.rs: `harmonia_call_librarian_exec` (19498-19540) and `start_harmonia_lap_close_watch` (12106-12128) | the mark of b(1); the watch trigger of b(2); optionally the size line at a landing only (e) | `mod harmonia_tests` (:32295): new rows that the exec marks on a hand-back, not on a refusal, and before the queue return; amend `harmonia_retires_at_lap_close_by_the_ledger_and_not_by_a_ring` by name (rule changed) |
| **P** | main.rs: `lap_close_tick` (11909-11920) and `start_fixed_seat_lap_close_watch` (12018-12048) | a second trigger, `fresh_line_due(close_small_tail → last_request → context, FRESH_LINE)`, under the same gate (`ready && inbox == 0 && !leaving`) plus `open_background_tasks(tail).is_empty()`; the board row says "at the fresh line (<n>k)" instead of "lap close" | `mod l370_fixed_seat_retire_tests` (:32407): the tick with the size trigger (over and idle → respawn; over and busy → wait, no mark; under → nothing; context None → nothing) |
| **B** (words) | `brief/core/harmonia.md` (:9, and its map by path), `brief/core/main.md` (the fresh line, and "read your carry first" until C's hook lands), `COMMITTEE.md`/`BUILDING.md` where they describe the retire, `CHANGELOG.md` | | none |

- Seams:
  - O and P call C's `fresh_line_due` / `landing_marks` / `FRESH_LINE`. Fix those signatures in the packet so all three build at once.
  - O and P edit disjoint function bodies in main.rs, so their hunks do not overlap. Harmonia merges C, then O, then P.
  - The queued-ring gap for builders (finding 4: :19273 and :19420) is outside this lap's shape. I am naming it, not splitting it; it would be one more P-sized piece in the two ring executors.
- **The retire tests by name** (they must stay green):
  - retire.rs: `a_marker_moves_the_transcript_aside_and_is_spent` (:161), `no_marker_leaves_the_transcript_to_resume` (:174), `a_marker_with_no_transcript_is_spent` (:196), `a_second_retire_keeps_the_first` (:183), `the_retire_reads_the_switch_by_the_cores_own_rule` (:216), `lap_close_is_a_filed_row_after_the_session_began` (:235), `a_lap_filed_while_a_later_lap_is_open_closes_nothing` (:257), `a_filed_row_is_not_read_until_it_has_settled` (:276), `an_abandoned_lap_from_before_the_filed_one_does_not_hold_the_seat` (:302);
  - main.rs: `harmonias_lap_close_watch_obeys_intake_full` (:32237), `a_retired_builder_comes_back_on_its_own_id_and_keeps_its_letter` (:32246), `a_delivered_hand_back_retires_and_retire_wins_over_the_cut` (:32261), `a_held_fanout_hand_back_retires_its_builder` (:32281), `harmonia_retires_at_lap_close_by_the_ledger_and_not_by_a_ring` (:32394), `a_filed_lap_respawns_an_idle_seat_with_an_empty_inbox` (:32423), `nothing_happens_with_no_filed_lap_the_retire_off_or_the_seat_asleep` (:32443), `the_chair_and_the_librarian_start_their_lap_close_watch_at_spawn` (:32461), `every_ring_to_a_fixed_seat_holds_while_it_is_started_again` (:32598);
  - graph.rs: `green_retires_the_sender_as_a_delivered_hand_back_does` (:1377), `the_app_rings_harmonia_for_the_end_node_and_retires_the_sender` (:1471).
- **The cargo commands**, from `consonance/src-tauri`. inferred: not run, as the packet forbids a build here. The package is `consonance` (Cargo.toml:2), and the filters are substrings of the module paths above.
  ```
  cargo test --bin consonance --no-fail-fast -- retire
  cargo test --bin consonance --no-fail-fast -- harmonia
  ```
  - `retire` matches `retire::tests::*`, `retire_wiring_tests::*` and `l370_fixed_seat_retire_tests::*`.
  - `harmonia` matches `harmonia_tests::*` and the graph.rs Harmonia rows.
  - The JS: `node --test consonance/hooks/sessionstart-pinned.test.js`.

## Corrections

- In the packet: the fixed-seat watch is at main.rs:12018, not ~11997-12015; its tick is at :11909. The board's context figure is `keep_warm_row` at :17251, fed from :17364.
- In the decided shape: item 3's chair carry. See finding 1.
- In my own piece 3 (`handback/p-l379-read-E_2026-12-15.md` §c), I said eight builder retirements were "each followed in the same second by a fresh spawn". That holds for the eight, but a hand-back that is **queued** retires nothing (finding 4), and that case did not show tonight until my own ring at 09:39Z.

## Left out, and why

- **No cargo or node test run.** The packet says read only, with no build.
- **The end-of-sitting retire** named in `retire_after_ring`'s comment (:18530, "they retire at lap close and at the end of the sitting") was not traced. Every fixed-seat retire tonight came from the lap-close watches (the board rows above).

## Left running or on disk

Nothing is running. The scratch scripts are under the scratchpad path named in `handback/p-l379-read-E_2026-12-15.md`. None was used for this map beyond node one-liners.
