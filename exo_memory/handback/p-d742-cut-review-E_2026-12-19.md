# Hand-back: D742 cut-review (pane E, 2026-12-19)

VERDICT: GREEN

C's frame rule holds on every shape on disk and on every broken frame I built. My D741 `/model` twin now goes Fresh. His prompt commands outside a whole frame stay his. Two lies went red; neither is a wipe on any shape Claude Code writes, so neither holds the landing (§3). Item 1's row is green at C's head, but it does not go red on a second caller in another file or through a fn pointer (§3.2). That gap was already in the row at base, and C's change did not add it.

Packet: `exo_memory/loop/packet_d742_pass8_2026-12-19.md`, node cut-review. I read C's branch `d742-cut-C` at 3e3fe9663 in my detached evidence worktree `C:/consonance-scratch/e-d742-cut-review-ev`. I wrote nothing in C's worktree. Tier: prove it, as a read.

## 1. My D741 rows, re-run first, against C's head
How: D740's 15 rows and D741's 13 rows (unchanged), plus 18 new e742 rows, were appended as one module to `retire.rs` in the evidence worktree (`_evidence/e742_probe.rs`). Two lies for item 1 went in with them (§3.2). Everything ran in one build, and both files were restored afterwards.
- Before the run: `heavy-run.js --wait-game` → no game of his. `--status` → no hold, both slots free.
- The run: `heavy-run.js --run --priority belownormal … cargo.sh probe.log e74 d740_talk retire cut_at_handback d739_hand_off_tests keep_warm_visit_tests` → **209 passed, 5 failed** (rc 101).
- checked: `git checkout --` of both files, then `git status --short | wc -l` → 0.
- C's own rows in my build: checked: `grep "^test " probe.log | grep -v e74 | grep -vc " ok$"` → 1, and that 1 is the `test result:` line. **0 failed.** That includes the new keep_warm row, C's three frame rows and the keep rows.
- **§3.1's `/model` twin**, `e741_his_local_model_between_turns_is_not_his_words` (D741's red) → **ok**, Fresh.
- The three D740 reds stay red, each for the reason D741 gave: the retyped first line (C's named gap); a delivery queued into his turn (the chair's call); and `e740_real_landing_recorded_after_a_slow_submit_check_still_matches` (obsolete: the row builds its record in the old order).

## 2. The real frames on disk
- checked: `frames.js` (C's rule ported to JS: neighbour user rows in file order, meta caveat before, stdout after) over all 263 transcripts → **10 caveats, 10 echoes, 10 framed**. Each caveat is followed by exactly one echo and then its stdout.
- The 10 are 7 `/model` and 3 `/compact`, all in the Third Place. There are none in the chair or the librarian, and no prompt command is framed. So on disk the rule steps over exactly the 10 rows it should and nothing else.
- inferred, from the installed `claude.exe` (strings, Dec 18 build): Claude Code's own text separates "a /command the user typed themselves and sent to you as a request" from "one recorded as run directly in Claude Code, such as /model". That is the distinction C's frame reads. I did not find the code that writes the caveat; its wording is not in the binary as plain text.

## 3. Lies
### Held (16 of 18 e742 rows green)
- **No stdout row:** the frame followed by the notice → Withdraw. Followed by his words → Withdraw. stderr in place of stdout → Withdraw. All on the safe side.
- **Back to back:**
  - `/model` then `/compact`, each in its own frame, then the compact summary → Fresh.
  - Two echoes, then two outputs → Withdraw (safe).
  - One older plural caveat over two commands → Withdraw: the second echo has no caveat of its own. This is the safe side, losing forward motion. Disk shows 0 such frames (§2: 1:1).
- **His real slash command near a frame:**
  - His `/review the diff, then fix what you find` right after a whole `/model` frame, with its meta body → Withdraw.
  - The same right after a caveat and an echo with no stdout → Withdraw.
- **The frame split across a delivery:**
  - The delivery's row between the caveat and the echo → Withdraw. The echo loses its caveat, the safe side.
  - The delivery queued (an attachment) inside the `/compact` frame → Fresh: the delivery began the work.
  - His words queued inside the `/compact` frame → Withdraw.
  - The tail cut inside a frame (echo first, caveat outside), then the delivery → Fresh.
- **Around it:**
  - A framed `/model` after his own turn, with no delivery before it → Withdraw: stepping over finds his question.
  - A framed `/model` after the ring → Withdraw (spoken after, unchanged from base: `spoken_after` still counts every prompt, flagged or not).
  - The caveat with string content → Fresh.
  - `/compact keep the plan and the open reds` in its real frame → Fresh. This changes D741's behaviour: there, args made a compact his. C allows args inside the frame on purpose (C §2, "Why args are allowed"), and I agree. The args go to the summarizer, not the seat, and the caveat says so.

### Red (2 rows, the wipe direction, a shape not on disk)
1. **His prompt command inside a whole local frame → Fresh** (`e742_his_prompt_command_with_words_inside_a_whole_frame`, `probe.log`: left Fresh, right Withdraw). His skill with args, framed → Fresh as well (`e742_his_skill_echo_message_first_inside_a_frame`).
   - Cause: the rule reads the frame and never the command's name. Any echo between a meta caveat and a stdout row is stepped over, words in its args included.
   - Why it is not a HOLD: the frame is Claude Code's own statement that the command was "not sent to you as a message". A prompt command in that frame would be Claude Code contradicting itself. 0 of 10 real frames hold one (§2). A name list would be worse: it would miss new local commands and could not tell a skill named like one.
   - What would change my mind: one real transcript row where a framed echo is followed by a model turn acting on its args.
2. **Item 1's row: a second real caller it does not see.** In the same build, two callers went into the scratch copy, and `visit_third_place_has_one_caller_and_the_tick_never_starts_it` stayed **ok** (`probe.log:165`):
   - (a) `crate::visit_third_place_exec(app, None, "")` in `retire.rs`. Every module of the crate can call a private fn at the crate root, and the row reads `src/main.rs` only.
   - (b) `let go: fn(…) -> String = visit_third_place_exec; go(…)` in main.rs. No `(` follows the name.
   - Not C's regression: at base the row has the same needle, the same single file and the same blind spots. C's K1 (a direct second call in main.rs) does turn it red, so the row works for the case it was written for.
   - A fix, for a later pass: count the bare name `visit_third_place_exec` over every `src/*.rs`, expecting 2. That catches (a) and (b). The packet asked whether the row goes red; for these two it does not.
   - inferred: I did not re-run a positive control of my own (a direct call) in my build. C's K1 is that control, and both of my callers are misses by reading as well: (b) has no `(`, and (a) is in a file the row never opens.

## 4. Callers and scope
- checked (C §2, re-read): `prompts(` is called by `spoken_after` and `begun_by_delivery` only. `command_echo` is used in `bare_compact_echo` and `prompts`. Its `?` rewrite keeps the old early returns: an unknown tag or an unclosed tag gives None, as `return false` did.
- C's main.rs change is the split literal and its comment only (`git diff 3ef143a33 3e3fe9663 -- main.rs` → 1 line changed, 1 added).

## Corrections, mine
- My first take on the two framed-prompt reds was "a wipe, HOLD". I changed it after reading what the caveat says and that no real frame holds a prompt command. I kept both rows asserting Withdraw so that the red stays visible.
- The item-1 lie was not split into two builds. Both callers fail the needle by reading, so one green run covers both. A red would have needed splitting.

## Peak context
`node C:/consonance-scratch/c-d738-floor-ev/peak-since.js ~/.claude/projects/C--Consonance-instances-sibling-07b8a48f/a2122153-a37e-41a6-a86f-534267ec0565.jsonl 2026-12-19T20:44:00Z` → requests 29 | first 33,840 | **peak 115,210 tokens**. Read before this file was written.

## Left on disk
- Evidence worktree `C:/consonance-scratch/e-d742-cut-review-ev`: detached at 3e3fe9663, clean. Remove it after the land.
- `C:/consonance-scratch/e-d742-cut-review-evid/`: `probe.log`, `heavy.log`, `frames.out`, `caveat_src.txt`.
- In the repo, under `_evidence/`: `e742_probe.rs`, `frames.js` and `cargo.sh`. None holds his words.
- Nothing is running. My D739-D741 evidence worktrees are settled and can go; I removed nothing.

BASE: C:/consonance-scratch/e-d742-cut-review 3ef143a33
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d742_pass8_2026-12-19.md · C:/consonance-scratch/c-d742-cut/exo_memory/handback/p-d742-cut-C_2026-12-19.md · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d741-cut-review-E_2026-12-19.md · C:/consonance-scratch/e-d741-cut-review-evid/e741_probe.rs, cargo.sh, around.js · git diff 3ef143a33 3e3fe9663 · cut_at_handback.rs :290-445 at 3e3fe9663 · main.rs :33287-33296 · C:/consonance-scratch/e-d742-cut-review-evid/probe.log, frames.out · C:/Users/nname/.local/bin/claude.exe (strings) · exo_memory/map/README.md :1-12
NEXT: Harmonia land D742 when cut-review, guard-review, recall-control and records are handed on
