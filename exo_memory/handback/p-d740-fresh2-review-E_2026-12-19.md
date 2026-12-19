# Hand-back: D740 fresh2-review (pane E, 2026-12-19)

VERDICT: GREEN (D739's HOLD is fixed on the real rows and its control holds. 10 of 15 lies held. Of the 5 that went red, one is in the costly direction: his own slash command is skipped as a machine row. It has never been seen in the chair or the librarian, and its fix is two lines, so it goes to the next pass, not a HOLD. Details below.)
Packet: `exo_memory/loop/packet_d740_pass6_2026-12-19.md`, node "fresh2-review". Read: branch `d740-fresh2-C` at 4fdb238ee (code f63799f97), in my detached evidence worktree `C:/consonance-scratch/e-d740-fresh2-review-ev`. I wrote nothing in C's worktree. My probe module was appended to `retire.rs` there, run once, and the file restored (checked: `git status --short | wc -l` → 0). Tier: prove it, as a read. Evidence: `C:/consonance-scratch/e-d740-fresh2-review-evid/` (logs, and the real fixtures stay in scratch because they hold his messages). In the repo: `…_evidence/e740_probe.rs`, `heads.js` and `cargo.sh`.

## 1. D739's probes, re-run first, on the real 12-19 librarian rows, through C's whole decision (`retire::after_hand_off_in`)
- checked: `e740_real_talk_ring_withdraws_even_with_every_delivery_recorded` → ok. The ring at 16:18:18, inside his conversation, now gives **Withdraw** (D739 gave Fresh). That holds even with every labelled row in the slice put into the record.
- checked: `e740_real_talk_then_his_next_message_withdraws` → ok.
- checked: `e740_real_landing_control_goes_fresh` → ok. Harmonia's landing began that turn, and the ring at 16:34:20 still goes **Fresh**.
- C's own rows in my build (my own worktree and target dir, the same filters plus `cut_at_handback`). checked: `heavy-run --priority belownormal … evid/cargo.sh probe.log -- e740_probe d740_talk_tests d740_talk_wiring_tests d739_hand_off_tests retire::tests cut_at_handback` → **114 passed, 5 failed**. All 5 failures are my probes (§3). C's rows: 104 passed, 0 failed (checked: `grep "^test " probe.log | grep -v e740_probe | grep -c " ok$"` → 104). The build has 8 warnings, the same count C reports.

## 2. Lies that held (each row could have come out the other way)
- A label he types by hand with words the app never wrote → Withdraw.
- His Enter while a delivery's turn works, before the ring, seen only as the `enqueue` row (the attachment comes after the ring) → Withdraw.
- His message between a delivery's turn and the ring's turn → Withdraw.
- He presses Esc, then types, before the ring → Withdraw. He presses Esc after the ring and says nothing → Withdraw (the interrupt row counts as spoken after the hand-off).
- The chair: a librarian ring, the chair asks him, and his "go" (pasted) begins the dispatching turn → Withdraw. A ring-begun turn that dispatches, with his word typed after the dispatch → Withdraw.
- **No prefix the app writes is missing.** checked: every `inject_to_pane(` caller, 20 sites in main.rs and graph.rs, maps to one of C's 10 labels or to a leave-out named in his hand-back:
  - The keep-warm writer is `keep_warm_send` (main.rs:18396). The close-small writer is `close_small_send` (:19452/:19520: `ASK` and `/compact`, his click). The premise writer is `route_premise_on` (:20479, `[pane:`). The drain re-writes the queued message, whose head is unchanged.
  - The only native door is B (`native_door.rs:126`).
- **The record and the watch use the same key.** checked: `ADDRESS_TABLE` sends Harmonia's and the Third Place's rings to `LIBRARIAN_SID` (main.rs:17512, :17516). The watch reads `delivered_into(sid)` for that same id.
- **The Third Place is never cut.** checked: grep `retire::mark(` → main.rs:12783 (`mark_after_hand_off`, called only with LIBRARIAN_SID :20242 and MAIN_SID :23021), :12940 and :20645 (Harmonia), :19662 (builders, which return early for any fixed seat; THIRD_PLACE_SID is fixed at :14265). The watch is started for exactly 2 seats (:13039, :13108).
- **His last reply stays on his screen.**
  - checked: `node term-kept-screen.test.js` at C's head → 11 passed, 0 failed. The same file against base f221986f9's term.js (temp copy, restored) → 6 passed, **5 failed**, so the rows can go red.
  - checked: `retire_respawn` emits `pane-respawning` before `spawn_claude_pane`, and `reopen_failed` when the spawn fails (main.rs, its body, lines +10 and +15).

## 3. Lies that went red (`probe.log:192-232`)
1. **His slash command begins the turn → Fresh (the costly direction).**
   - Rows (two shapes, a skill's and a local command's): a delivery that did not hand off, then his `/command` 5 min later, then the seat rings in that turn.
   - Cause: `cut_at_handback.rs:297-298` lists `<command-name` and `<command-message` as machine rows, so the opening prompt steps back to the delivery.
   - How often: checked, a grep for `<command-name>/` over every chair and librarian transcript (projects and attic) → **0**. The only ones on disk are the Third Place's `/model` and `/compact` at 08:55.
   - Fix (C's file): drop those two entries. No case needs them stepped over. The app writes only `/compact` into these seats, and that is his click. A slash command typed mid-turn is a `queued_command` whose text is `/x`, which is not machine already.
   - What would make this a HOLD: any `<command-name>` row in the chair's or the librarian's transcript.
2. **A delivery's first line, retyped by him within 30 min of the same write → Fresh.** This is C's named gap, confirmed. inferred: rare. I accept it.
3. **A delivery queued into a turn his message began → Fresh.**
   - The path is real: the gate forces a write at its bound with a stale or missing stamp (`Forced::NoUsableSignal`/`SignalContradicted`, main.rs:15381). checked: `persist.log` `DELIVERY FORCED` → 85 into the chair and the librarian, 11 of them STALE or NO STAMP (the latest about 12-15).
   - His 10:28 words ("as soon as it recieves the handoff … does its real job, then after doing it, compacts") read for Fresh. The packet's "begun by" reads for Withdraw. **The chair's call**, not mine.
4. **A delivery decided on a slow submit check is not recognised → Withdraw.** This is the safe direction, but the forward-motion fresh silently does not fire.
   - `note_delivered` is stamped after `deliver` returns (main.rs:17078). The submit check reads at +200/+500/+1100/+2300 ms after the Enter (`SUBMIT_CHECK_GAPS_MS`, :17103), and the match allows 2 s (`DELIVERY_SLACK_MS`, cut_at_handback.rs:374).
   - checked: the real landing slice, with the record at row +2,300 ms → Withdraw.
   - Fix: take the stamp before the write.
   - inferred: how often this happens cannot be read from the board (1,379 `Received` receipts do not say which reading decided).
5. Smaller, not a row: `every_bracketed_message_head_is_sorted` scans only main.rs's `let msg = format!("[` form. A new head in graph.rs, premise.rs or a `const` would not trip it.

## Why GREEN
His D739 case (real rows, today, 2 of 3 librarian rings) is fixed, and the control holds. The one costly lie needs a behaviour never seen in these two seats, and its fix is two lines; item 3 is a reading of his words, for the chair. A HOLD here would keep the whole fresh fix out of his one relaunch.

## Corrections, mine
- My first hand-typed-header row used the ring's exact first line. That is the retype case (item 2), not a hand-typed label, because `head_line` is line 1 only. I changed it to a label with words the app never wrote before the run.

## Peak context
`node C:/consonance-scratch/c-d738-floor-ev/peak-since.js ~/.claude/projects/C--Consonance-instances-sibling-07b8a48f/a2122153-a37e-41a6-a86f-534267ec0565.jsonl 2026-12-19T17:45:00Z` → requests 52 | first 41,836 | **peak 147,819 tokens**.

## Left on disk
- Evidence worktree `C:/consonance-scratch/e-d740-fresh2-review-ev` (detached at 4fdb238ee, clean). Evidence folder `C:/consonance-scratch/e-d740-fresh2-review-evid`. Cargo artifacts are in `C:/consonance-scratch/.build/E`.
- D739's `e-d739-fresh-review-ev` and `e-d739-fresh-review` are still there. That HOLD is now settled, so both can go. I removed nothing.
- Nothing is running.

BASE: C:/consonance-scratch/e-d740-fresh2-review f221986f9
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d740_pass6_2026-12-19.md · C:/consonance-scratch/c-d740-fresh2/exo_memory/handback/p-d740-fresh2-C_2026-12-19.md · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d739-fresh-review-E_2026-12-19.md :1-60, _evidence/e_probe.rs, cargo.sh · git diff f221986f9 f63799f97 -- cut_at_handback.rs · retire.rs :155-185, :484-658 · main.rs :12730-12800, :12800-12890 (watch, fixed_seat_respawn_fresh), :15381-15390, :17000-17090, :17207-17290, :20231-20280, :20440-20480, :20629-20675, :17505-17516, :14261-14269, :19640-19665, retire_respawn · native_door.rs :14, :126 · C:/Consonance/data/board.jsonl and persist.log (receipt and FORCED counts) · librarian and chair transcripts and attics (row shapes, counts) · C:/consonance-scratch/e-d740-fresh2-review-evid/probe.log, js-kept-head.log, js-kept-base.log
NEXT: Harmonia land D740 when fresh2-review and private2-review are handed on
