# L295 piece 1: a STOP or HOLD reaches a busy pane (pane A, machine L, 2026-12-05)

The order: the chair's message of 08:53:00Z. TIER: prove it. BASE: room main 36c49db0c. The packet: `exo_memory/loop/packet_room_interrupt_busy_pane_2026-12-05.md`, "Pieces" item 1 and "Registered before the run" (read whole this turn).

## The answer

- **Built, on branch `a-l295-interrupt`.** The commit and its sha are in the ring. It is not merged and not pushed: the landing is a separate order.
- Every change is in `main.rs`: `gate_or_queue`, `drain_inboxes`, `chair_inject_exec`, `librarian_call_exec`, the `Inbox`, and new functions beside them.
- B's range, the D628 work turn in `keep_warm_send`, is not touched.
- New files: `bin/interrupt_probe.rs`, plus its MAP.md lines.
- **The probe says Esc is safe for the conversation and costs the running tool.** This is why I built rather than refused. Its lines are below.

## 1. The probe, on a scratch seat (never a room seat)

**Setup:**
- `cargo run --bin interrupt_probe -- C:/consonance-scratch/a-l295-probe/seat1 haiku`: Claude Code 2.1.337, launched with `--dangerously-skip-permissions` as a builder pane is.
- Each condition starts one turn of three Bash calls, `sleep 8 && echo one|two|three`, one after another.
- Output: `C:\consonance-scratch\a-l295-probe\run1.out`, with every transcript row printed.

**(i) Text written mid-turn** (deliver()'s bytes, 0.6 s after tool one's result). checked:
```
08:55:00.879Z queue-operation enqueue "[chair:MAIN] probe i, written mid-turn. Reply with the one word: india"
08:55:01.233Z assistant  tool_use sleep 8 && echo two
08:55:09.435Z queue-operation remove "[chair:MAIN] probe i, written mid-turn. ..."
08:55:11.815Z assistant  tool_use sleep 8 && echo three
08:55:21.004Z assistant  "india\n\nThe three sleep commands ran in order ..."
```
- Claude Code queues it itself and attaches it at the next tool boundary, but the work goes on: tool three still ran.
- So a STOP written mid-turn is seen only when the running tool ends. Behind a build or an AC run, that is minutes.
- (My probe's "user row landed: false" is its own miss: the message arrives as an attachment at `remove`, not as a user row.)

**(ii) Esc, then the text** (Esc 2 s into tool two, 600 ms pause, then deliver()'s bytes). checked:
```
08:56:46.007Z assistant  tool_use sleep 8 && echo two
08:56:47.371Z user  tool_result "The user doesn't want to proceed with this tool use. The tool use was rejected ..."
08:56:47.373Z user  "[Request interrupted by user for tool use]"
08:56:47.998Z user  "[chair:MAIN] STOP probe ii, after Esc. First say in one line what you were doing and where it stopped, ..."
08:56:49.372Z assistant  "I was re-running the three sleep-and-echo Bash calls you asked for. The first (`echo one`) completed, and the second (`sleep 8 && ec..."
```
- The STOP's user row landed **1,737 ms** after the Esc.
- The running tool was cut, and tool three never ran.
- The conversation was kept: the seat said what it was doing and where it stopped.

**(iii) Esc with a hand-typed draft in the composer, mid-turn, then Enter alone.** checked:
```
08:57:08.825Z user  tool_result "The user doesn't want to proceed with this tool use. ..."
08:57:08.827Z user  "[Request interrupted by user for tool use]"
08:57:11.261Z user  "his draft kilo"
```
- One Esc interrupted the turn and **did not clear the draft**: the next Enter submitted it whole.
- My screen check for the draft read false both before and after. That check is wrong (the drawn line is not matched as typed); the transcript is the evidence.
- The build never sends Esc over a draft anyway.

**What the probe does not show:**
- inferred: an Esc that cuts a running `git merge`, `git commit` or `git push` kills that process. The remote side of a push is all or nothing, but a cut merge or commit can leave `MERGE_HEAD` or `.git/index.lock` behind.
- No git command was cut in the probe.
- That is why every STOP carries a line asking the pane to say what was cut (§2), and why a STOP is the chair's or the librarian's to send.

## 2. What was built

**What a STOP is** (`interrupt_marker`, pure):
- The head is the tag the system writes: `[chair:MAIN] ` (`chair_inject_exec`) or `[librarian:LIB] ` (`librarian_call_exec`). A pane's ring is headed `[pane:X]` by the system and can never carry either.
- Then an optional lap id and an optional `same lap`, with their punctuation.
- Then the **first word** must be `STOP` or `HOLD`, in capitals and whole.
- Tonight's "[chair:MAIN] L294 same lap: HOLD THE PUSH …" is one. "[chair:MAIN] L295: hold on to the trace" and "[chair:MAIN] L295 piece 1 (A): a STOP or HOLD reaches …" are not.
- **For the chair:** put STOP or HOLD as the first word after the lap id. Capitals and first word, because a false positive costs a working pane its turn.

**What happens to it** (`interrupt_decision`, pure, from the same readings the gate takes):

| the pane | its composer | what is done |
|---|---|---|
| would take any message now | empty | delivered as a normal message, no Esc |
| busy | empty | ONE Esc, then the message |
| busy or idle | **his draft** (D074) | no Esc; the draft is not touched; queued with a board row `STOP WAITING -> X: his draft is in the composer; no Esc was sent and his text is not touched ...` |
| busy | unreadable | no Esc; it waits (unknown waits, as everywhere in this gate) |

**After the Esc** (`send_esc_and_settle`):
- one Esc, never two (two open Claude Code's rewind);
- then it polls the screen every 150 ms until the prompt is back, for at most `INTERRUPT_SETTLE_MS` 3 s;
- then the caller delivers as before (paste, seen, Enter, verified);
- the board row is `INTERRUPT -> X (STOP): ... Esc sent, its prompt came back in N ms`.
- If the prompt is not back by then, it delivers anyway, and Claude Code queues the paste (probe i).

**A waiting STOP:**
- The drain asks the same rule every tick and takes the STOP before the FIFO head (`Inbox::take_interrupt`).
- **A STOP that ever saw his draft never sends Esc** (`interrupt_take`). Once he submits that draft, the running turn is likely his own. That STOP then goes when the pane would take any message.
- The reading that made it wait is recorded on it at the door, so a draft submitted before the next tick still counts.

**The line every STOP carries** (`with_interrupt_note`, above the send stamp): "(The app sends Esc before a STOP when your turn is running, and Esc cuts a running tool. Before you act on this, say in one line what you were doing and where it stopped: a merge, a commit, a push, an AC run, or nothing.)" This serves the registered "no turn is lost".

**Every other message is unchanged:** an ordinary ring to a busy pane still queues, with the same code path and the same rows.

## 3. The rows (`l295_interrupt_rule_tests`)

The packet's four rows, through the pure rule:
- `row1_a_stop_to_a_busy_pane_with_an_empty_composer_is_esc_then_the_message`;
- `row2_an_ordinary_ring_to_a_busy_pane_still_queues`;
- `row3_a_stop_with_his_draft_in_the_composer_sends_no_esc_and_waits`;
- `row4_a_stop_to_an_idle_pane_is_a_normal_message`.

Plus:
- the marker, what is and what is not one (including a multibyte head that must not panic);
- `a_queued_stop_that_saw_his_draft_never_sends_esc`;
- the note sits above the send stamp, and only on a STOP;
- the wiring, read from the source: the door asks the rule before its ordinary queue and sends Esc; the drain takes a STOP before the FIFO head; both senders mark the message.

**"Within 5 s" is not a unit row.** It is a live figure:
- the probe's Esc-to-user-row was 1,737 ms;
- the settle bound is 3 s;
- the landing re-runs the live probe on the installed build, as the packet orders.

**The test run: `cargo test --bin consonance` on the branch, BelowNormal, under heavy-run, gated on AC closed.**
- Result: 1374 passed, 3 failed, 8 ignored. All 12 L295 rows pass. Output: `C:\consonance-scratch\a-l295-test2.out`.
- `light_the_librarian_worst_case_intake_is_under_145_000` is the older red (also red at 58fb674, per the L294 hand-back).
- **Two were mine.** Each guard pinned a rule this lap changes, so each is amended by name with a comment:
  - `pane_call_tests::the_success_audit_line_is_the_shape_the_counter_reads` looked for the literal format string inside `pane_call_librarian_exec`. That string now lives in `counted_ring_row`. The row now pins the call there and the shape in `counted_ring_row`. The bytes are unchanged (`row5_the_counted_row_is_the_shape_chain_status_reads`).
  - `submit_check_tests::the_source_writes_one_paste_and_no_clear_or_delete_key` forbade any live write of `b"\x1b"`. The ruled change IS one Esc. The row now allows **exactly one** `b"\x1b"` in the live code, inside `send_esc_and_settle`, and still forbids DEL, BS, Ctrl-U and Ctrl-C. The guard is narrowed, not removed.
- Three existing rows destructured `take_ready_read`'s tuple as 4. They now take the fifth member as `_`: a type follow-on, with nothing they check changed.
- **The re-run after the amendments** (AC closed at 09:25:30Z): the two amended guards, the L295 rows and both guard modules whole gave **38 passed, 0 failed** (`C:\consonance-scratch\a-l295-test3.out`).
- **The branch:** `a-l295-interrupt`, tip baedee617 (349b05c94, the build; baedee617, the amendments), from 36c49db0c. Not merged, not pushed.
- My first test run was stopped at 09:07Z when E's run 8 started AC. It had begun before AC was up. Every later run was gated on AC closed.

## 4. The second change: a queued ring is counted on delivery (the chair's 08:59:04Z addition)

The ruling at 309dc5670, from B's trace (`exo_memory/loop/stall_trace_work_turn_2026-12-05.md`; `p-l295-workturn-B` "Proposed" (1)):
- a `call_librarian` ring QUEUED behind a busy librarian was delivered later;
- but the delivery never wrote the `call_librarian X -> LIB [...]` row the pulse counts;
- so the pane read as owing, and D628 sent it a work turn.

**No text parsing was needed.** The drain does not read the message to know who sent it:
- `Queued` gains `ring_from`, the mount letter.
- `pane_call_librarian_exec` sets it on the branch where `gate_or_queue` queued the ring, by `Inbox::mark_ring(dest, &msg, letter)`: the exact queued text, send stamp included, newest match.
- `take_ready_read` carries it out (its tuple gains a fifth member; `take_ready` and every caller are updated).
- The drain writes `counted_ring_row(letter, "DeliveredFromQueue", label)` after a write that succeeded.
- Nothing is counted at queue time, so each ring is counted once on either path.
- The direct path writes the same row through the same function (`counted_ring_row(letter, "{receipt:?}", preview)`), with its bytes unchanged.

**The rows:**
- `row5_a_queued_ring_carries_its_letter_to_the_take` (the Inbox, with an unmarked message ahead of it);
- `row5_the_counted_row_is_the_shape_chain_status_reads`;
- `row5_counted_once_on_delivery_never_at_queue_time` (wiring: the door never counts; the ring is marked on the queued branch; the drain counts after the write).
- The pulse's half, in `consonance/tools/chain-status.test.js`:
  - "L295 — a ring held while the librarian is busy left the pane OWING": the board as it read before the fix, `handbacks 0 of 1 (owing A)`;
  - "… is counted once, on delivery, and the pane is no longer owing": `HANDBACKS IN, NOT COLLATED — 1 of 1 (A)`.
  - checked: `node --test consonance/tools/chain-status.test.js` → pass 179, fail 0.

**Seen, not built:** the direct path calls `cut_at_handback_after_ring` after a delivered hand-back, and the drained path does not. So a hand-back that waited in the queue never triggers the L218/L294 cut. That is one call in the same place, for the chair to assign.

B's proposal (2), a pause the room can read, is parked as ruled.

## L294, the wake check owed from the last lap (read this turn)

- `wc -c`: O's CLAUDE.md is 25,136 B, and the chair's 44,170 B.
- `grep -c "# BOOT — the room you wake into"`: 0 in both.
- Both are under the registered bars (40 KB and 50 KB). The librarian scored it at 36c49db0c.

## Not done

- No merge, no build, no push, by the order.
- No live probe of the app itself: the app has to run the new build first, which is the landing's.
- I did not test cutting a git command.

## Files

- `consonance/src-tauri/src/main.rs`, `consonance/src-tauri/src/bin/interrupt_probe.rs` (new), `consonance/src-tauri/src/MAP.md` (the gate row and the probe), `consonance/tools/chain-status.test.js` (two rows).
- Scratch: `C:\consonance-scratch\a-l295-probe\` (run1.out, the seat's folder), `C:\consonance-scratch\a-l295-test1.out`.
