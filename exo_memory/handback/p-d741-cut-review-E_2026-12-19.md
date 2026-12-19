# Hand-back: D741 cut-review (pane E, 2026-12-19)

VERDICT: GREEN

C's two fixes hold. My D740 slash-command rows now read Withdraw. The app's own `/compact`, in the real surround the transcript writes, still goes Fresh. The new stamp matches fast, slowest and held deliveries, and a record with no row fires nothing. One lie went red, in the safe direction: a local command he runs between turns (`/model`) is now read as his words. A turn the delivery's work continues then keeps its thread, where D740 went fresh. That has been seen 0 times in the chair or the librarian, so it does not hold the landing. It goes to the next pass (§3.1).

Packet: `exo_memory/loop/packet_d741_pass7_2026-12-19.md`, node "cut-review". I read C's branch `d741-cut-C`, code commit 27d84d2cf, in my detached evidence worktree `C:/consonance-scratch/e-d741-cut-review-ev`. I wrote nothing in C's worktree. Tier: prove it, as a read.

## 1. My D740 probes, re-run first, against C's head
How: D740's 15 rows (`e740_probe.rs`, unchanged) plus 13 new e741 rows were appended as one module to `retire.rs` in the evidence worktree. They ran once through C's whole decision (`retire::after_hand_off_in`), and the file was restored afterwards.
- checked: `git status --short | wc -l` → 0.
- checked: `heavy-run.js --run --priority belownormal … cargo.sh probe.log e74 d740_talk retire cut_at_handback d739_hand_off_tests` → **176 passed, 4 failed** (rc 101; `--wait-game` → no game of his, `--status` → no hold, no timing lock).
- C's own rows in my build: checked: `grep "^test " probe.log | grep -v e74 | grep -c " ok$"` → **152 passed, 0 failed**. checked: no warning points at `cut_at_handback.rs` or the changed main.rs lines (`grep -- "--> " … | grep -c` → 0).
- Of the D740 rows:
  - The real librarian rows still hold. The talk ring withdraws, with every delivery recorded and with his next message after it. The landing control goes Fresh.
  - D740's red slash-command rows (§3.1: a skill's shape and a local command's shape) are now **green**, both Withdraw.
  - Three D740 rows stay red, each expected:
    - The retyped first line: C's named gap.
    - A delivery queued into his turn: the chair's call, not this node's.
    - `e740_real_landing_recorded_after_a_slow_submit_check_still_matches`: it builds the record at row +2,300 ms, which models the old stamp-after order. The new order puts the stamp before the row. §2's stamp rows replace it.

## 2. Lies that held (13 new rows, 12 green)
- **Slash commands he types:**
  - `/review the diff` typed mid-turn of a delivery's turn, before the ring (enqueue, then queued attachment) → Withdraw.
  - A bare `/compact` he types mid-turn (queued text `/compact`, not the tag echo) → Withdraw.
  - His skill echo (message-first shape) with its meta body, opening the turn after a delivery's turn → Withdraw.
- **The app's `/compact` after the fix.** checked: the real echo, taken verbatim from the Third Place's 12-19 08:55:37 row → `"<command-name>/compact</command-name>\n            <command-message>compact</command-message>\n            <command-args></command-args>"`. Then:
  - A delivery, then a background task, then the real surround (the caveat meta row, the echo, the `<local-command-stdout>Compacted…` row and the compact summary), then the task's notice, then the ring → **Fresh**.
  - The same echo as an array of text parts → Fresh.
  - This row can go red: its twin with `/model` in the same frame gave Withdraw (§3.1), so the Fresh here comes from `bare_compact_echo`.
- **The stamp, on the real landing slice, record = row − lead:**
  - Fast native post (300 ms) → Fresh.
  - Slowest paste and submit (1,500 + 200 + 300 + 600 + 1,200 ms) → Fresh.
  - A 29 min inbox hold → Fresh. 31 min → Withdraw (outside the window, the safe side).
  - A record 1.9 s after its row → Fresh; 2.1 s → Withdraw (the slack holds both ways).
- **Why the stamp move is safe.** The match bounds the stamp from above only (`cut_at_handback.rs:410`: `w <= at + SLACK`, `at − w <= 30 min`). checked: `deliver` writes the payload first and only then waits (main.rs, `deliver` body: `write_all(payload)` precedes every `sleep`, the paste-seen poll and `SUBMIT_CHECK_GAPS_MS`). So the seat's row can never come before the new stamp, and moving the stamp earlier can only add matches, never lose one.
- **A failed write:**
  - A record whose write never reached the composer (no row), with his own words beginning the ringing turn → Withdraw. The record alone fires nothing.
  - A NotSubmitted delivery left in the composer and submitted unchanged by his Enter 10 min later → Fresh. That is the app's words beginning the turn, and the same as before this change.
- **Callers.** checked: `grep -rn "note_delivered("` → 2 production callers (main.rs:17048, :17080), both `wrote_at`. The 5 others are tests.

## 3. Lies that went red
1. **A local command between turns is now his words → Withdraw (the safe direction, forward motion lost).**
   - The row: a delivery's turn starts a task and ends. He runs `/model` (the real frame: caveat meta row, echo, `<local-command-stdout>Set model to…`). The task's notice continues the delivery's work and the seat rings. At D740 this went Fresh; at C's head it goes Withdraw (`probe.log:273-275`, left: Withdraw).
   - Cause: C narrowed the step-over to the bare `/compact` by name. C's own reason, "it carries no words and starts no model turn", is true of every **local** command (`/model`, `/effort`, `/context`, `/cost` …), not only `/compact`.
   - How often: checked, `cmdscan.js` over 265 transcripts (projects and attic) → 16 command-tag rows. Of these, 10 are user echoes, all in the Third Place (7 `/model`, 3 `/compact`), never cut. **0** are in the chair or the librarian.
   - A sharper fix for a later pass (C's file): a local command always sits in a fixed frame. checked: `around.js` on all 10 echoes → each has a `<local-command-caveat>` meta row with the same timestamp just before it, and a `<local-command-stdout>` row after it. A prompt command (a skill, `/review`) has neither. Stepping over an echo inside that frame would cover every local command and keep every prompt command his.
   - Not a HOLD: the direction is no wipe, the case is unseen in the two seats, and C's ruling is the packet's allowed narrowing.
2. **inferred, not a row: the model invoking a skill.** checked: `skillrows.js` → **0** `Skill`/`SlashCommand` tool uses in any transcript on disk, so its row shape cannot be read here. If Claude Code writes a non-meta command echo when the seat itself invokes a skill, a delivered turn that uses a skill would read Withdraw. That is the safe side, and it would show as fresh not firing.

## 4. The D732 line
My D732 line is already in `exo_memory/map/E.md` at the base, line 3695. checked: `git blame -L 3695,3695` → 58c26f42d ("map E: carry the D732 read-e line owed since D732"). I did not add it a second time. This node's own line is appended.

## Corrections, mine
- My first expectation for `e740_real_landing_recorded_after_a_slow_submit_check_still_matches` was "green after C's fix". It cannot be: the row builds the record in the old order itself. I read it as obsolete, not as a red against C, and §2's stamp rows replace it.

## Peak context
`node C:/consonance-scratch/c-d738-floor-ev/peak-since.js ~/.claude/projects/C--Consonance-instances-sibling-07b8a48f/a2122153-a37e-41a6-a86f-534267ec0565.jsonl 2026-12-19T20:10:00Z` → requests 25 | first 43,803 | **peak 102,885 tokens**. This was read before this file was written.

## Left on disk
- Evidence worktree `C:/consonance-scratch/e-d741-cut-review-ev`: detached at 27d84d2cf, clean. Remove it after the landing.
- Evidence folder `C:/consonance-scratch/e-d741-cut-review-evid`: `probe.log`, `heavy.log` and the scripts.
- Cargo artifacts: `C:/consonance-scratch/.build/E`.
- In the repo: `…_evidence/e741_probe.rs`, `cmdscan.js`, `around.js`, `skillrows.js`, `cargo.sh`, `carry.md`. None holds his words. The real librarian fixtures stay in `C:/consonance-scratch/e-d739-fresh-review-evid/`.
- D739's and D740's evidence worktrees (`e-d739-fresh-review-ev`, `e-d739-fresh-review`, `e-d740-fresh2-review-ev`) are settled and can go. I removed nothing.
- Nothing is running.

BASE: C:/consonance-scratch/e-d741-cut-review 1910fb3e7
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d741_pass7_2026-12-19.md · C:/consonance-scratch/c-d741-cut/exo_memory/handback/p-d741-cut-C_2026-12-19.md · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d740-fresh2-review-E_2026-12-19.md :1-80, _evidence/e740_probe.rs :1-130, cargo.sh · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d732-read-E_2026-12-16.md :75-85 · git diff 1910fb3e7..27d84d2cf -- cut_at_handback.rs main.rs · cut_at_handback.rs :325-420 · main.rs :17010-17082, :17105-17113, deliver body · ~/.claude/projects third-place transcript (the real /compact echo) · C:/consonance-scratch/e-d741-cut-review-evid/probe.log · exo_memory/map/E.md :3695 · exo_memory/map/README.md :1-12
NEXT: Harmonia land D741 when cut-review, guard-review, panel and maplines are handed on
