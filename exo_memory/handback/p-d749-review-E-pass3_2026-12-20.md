# D749 pass 3, node `review` (E): the re-read of fix (a), and item 8's docs brought up to it

Packet: `exo_memory/loop/packet_d749_pass3_2026-12-20.md` (node `review`). Tier: prove it. Seat: E, on D.
Worktree `C:/consonance-scratch/e-d749-review`, branch `d749-review`, off 9dd9584d5. Pass 3 adds docs commit **86dbe1fb2** (GATES.md, src/MAP.md), then this hand-back's commit.
The earlier records stand and are unchanged: `p-d749-review-E_2026-12-20.md` (pass 1, the BLOCKING finding at :30-44). 79a162f86 (items 5-7) stands as it is. b2722ea95 (item 8) stands, corrected by 86dbe1fb2.
Evidence: `p-d749-review-E-pass3_2026-12-20_evidence/`.

## The answer first
- **No BLOCKING finding. Fix (a) closes mine.** Every exit after the retake row now hands the lap back, the tests measure the stuck state, and E's mutant fires against a named behaviour test.
- One test gap, **not blocking**, found by a mutant of my own that C's run did not include. The debt gate's hand-back could drop the lap (`None` in place of `retaken`) and every test stays green. Below.
- The docs: b2722ea95 described the old order. 86dbe1fb2 corrects GATES.md and both src/MAP.md mentions.

## The re-read: `git diff 1437b8bff..d749-baton` (b0786fceb), mcp.rs part = 9328d5cef
**Is every exit after the retake paired with a return row?**
- checked: `grep -n -E "return|\?;|\?\)|\.await|send_chair|hand_back_after_ring|retake"` over `chair_inject` (mcp.rs from :693) → 7 returns in the body:
  - :698, bad token: before any retake.
  - :716, the retake's own write failure: nothing was written.
  - :724, the Refuse arm's OUT OF TURN: no retake.
  - :743, the debt gate: `hand_back_after_ring(.., msg, retaken, ..)`.
  - :760, the seal gate: the same, with `msg`.
  - :777, the trailer gate: the same, with `reply`.
  - the final `Ok(..)` after `hand_back_after_ring` (:798).
- No `?` exit anywhere in the body (the same grep: 0 lines matching `?;` or `?)`).
- The one `.await` in the span is the seal gate's `spawn_blocking`. Its `unwrap_or_else` turns a join error into a `SealVerdict::Refuse` (mcp.rs :750-756), so that error also leaves through :760, which hands back.
- `hand_back_after_ring` (mcp.rs :233-239) returns `out` untouched when `retaken` is None. When the write fails, it appends the WARNING and the `lap-row.js` command. So a refusal after a retake either writes the return row or says that it did not.
- The board line: `retake_line` is built in the Retake arm (:719) and pushed only after `send_chair` (:781) and `mark_rung` (:785), at :787-796. A refused dispatch posts only its own gate's audit line.

**Does any test measure nothing?**
- The two holder tests assert the gate's refusal text and one `gate: retake` row as controls, then `Open(Some("panes"))`.
  - checked: C's `red-final-tests-on-1437b8bff.txt` (on the branch) → on the old code the trailer test fails with `left: Some(Open(Some("chair")))`. That is my pass-1 stuck state, measured.
- The board-line test asserts the refusal reached the room's board before asserting the absence of "retook its baton". So the absence is not vacuous.
- The amended pass-2 structural test (`d749_chair_inject_retakes_the_baton_before_it_delivers`, mcp.rs :2010-2026). Its anchors `send` and `back` are full statements: `self.send_chair(` and `let out = hand_back_after_ring(.., out, retaken, ..)`. So `back` cannot land on one of the three new refusal hand-backs.
  - The amendment: its rule changed, and the packet ordered the change ("goes out only once the dispatch has gone out").
- One weak spot, recorded, not blocking. The control test `d749_a_retaken_dispatch_that_goes_out_posts_its_line_and_hands_the_lap_back` builds its server with the chair receiver dropped (`let (c, _) = unbounded_channel()`). So its `send_chair` returns "chair actuator channel is down" (mcp.rs :683-684). The path it controls is "dispatch attempted, actuator failed", not a real delivery.
  - The code treats both the same: `mark_rung` is stamped whatever the actuator reported (comment at :783-784). So the control still holds for the post-delivery ordering.
  - inferred: this also means the retake line says "delivers" when the actuator is down. That wording is pass 2's and outside fix (a).

**Does the mutant fire?**
- checked: C's `mutants-pass3.txt` → X1 (mine): "trailer refusal after a retake returns without a hand-back". It was CAUGHT by `d749_every_return_after_the_retake_hands_the_lap_back_first` **and** `d749_a_trailer_refusal_after_a_retake_leaves_the_laps_holder_as_it_was`.
  - So a behaviour test catches it, not only the text test. The harness counts a catch only when a named test fails, never on a build error (`mutants-pass3.js` header), and it restored the source byte-equal.
- **Varied, not repeated:** two mutants C did not plant. Each keeps the `hand_back_after_ring(` call that the structural test looks for, but passes `None` in place of `retaken`, so the lap is dropped.
  - Detached worktree `C:/consonance-scratch/e-d749-mut3` at 9328d5cef.
  - Command: `CARGO_TARGET_DIR=C:\consonance-scratch\.build\E node consonance/tools/heavy-run.js --run --priority belownormal --cmd "…" -- node mutants-e.cjs <worktree> <cargo> <out>`, filter `mcp:: lap_holders::` per mutant.
  - **applied 2 / caught 1 / NOT APPLIED 0; source restored byte-equal: true** (`mutants-e.txt`):
    - E2, the seal refusal hands back with None: **CAUGHT** by `d749_a_seal_refusal_after_a_retake_leaves_the_laps_holder_as_it_was` (256/1).
    - E1, the debt-gate refusal hands back with None: **SURVIVED** (257 passed, 0 failed).
  - Why E1 survives: the structural test checks that the call is made, not what it is given, and the debt path has no behaviour test. C said so for X3 ("Left out").
  - **Why not blocking:** inferred, from my pass-1 reading (:55) and re-read now. The debt gate cannot fire right after a retake. `mark_stands` (mcp.rs :250-257) lets an owed mark stand only when `mark_at >= baton_at`, and the retake row has just set `baton_at` to now.
  - If a later pass wants E1 dead without a debt-path fixture, the cheapest form: the structural test also asserts that each return passes `retaken` (`, retaken, now_ms()`). That is a one-line test change, which I did not make: mcp.rs is not in my allow.

## The docs (86dbe1fb2; `git show --stat 86dbe1fb2` → GATES.md +5/-2, src/MAP.md +2/-2)
- GATES.md, the baton bullet (:443-448). The order is now "delivers, posts the retake to the board, and then hands the lap back". Two additions:
  - a debt, seal or NEXT-trailer refusal after the retake hands the lap back the same way, with no retake line (the refusal's own line still goes out);
  - a lap open with no holder stays the chair's.
    - checked: `lap_holders.rs` :359 → "A retake from a lap whose row named no holder gets no return row".
    - `gate: rung` is the return row's gate. checked: `lap_holders.rs` :362.
- src/MAP.md, the rings row and the `lap_holders.rs` row. `hand_back_after_ring` is now named for "after it, and before each … refusal that follows the retake".

## My corrections, at the same weight
- My first mutant run came back **applied 0 / NOT APPLIED 2**. Both anchors carried one `)` too many, so neither mutant was planted (`mutants-e-run1-notapplied.txt`).
  - The harness refused to count them, which is what it is for.
  - I checked the corrected anchors with a `node -e` count (1 and 1) before re-running. The figures above are from run 2.

## Left out, and why
- No full suite, no merged-tree run of my own. C ran the merged tree (266/0), and the full suite is the lander's.
- My docs commit changes no code, so it needs no test.
- E1's test, for the reason above.

## Left on disk
- `C:/consonance-scratch/e-d749-review`, branch `d749-review`: 86dbe1fb2, then this hand-back's commit.
- Removed: `C:/consonance-scratch/e-d749-mut3` (`git worktree remove`, 0 changes in it beforehand) and its scratch evidence folder, after copying the evidence here.
- `C:\consonance-scratch\.build\E` stays warm. Nothing left running. The heavy-run slot is released.

## For Harmonia
Land in order: baton (9328d5cef, b0786fceb), then review (79a162f86, b2722ea95, 86dbe1fb2 and this hand-back's commit).

BASE: C:/consonance-scratch/e-d749-review 9dd9584d5f4af7627f30d52dfad8491975b339bf
VERDICT: GREEN
Fix (a) closes my BLOCKING finding: every exit after the retake hands the lap back, red-first shown, E's mutant caught by a behaviour test; one survivor (E1, debt path) recorded as non-blocking; item 8's docs corrected at 86dbe1fb2.
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d749_pass3_2026-12-20.md · C:/consonance-scratch/c-d749-baton/exo_memory/handback/p-d749-baton-C-pass3_2026-12-20.md · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d749-review-E_2026-12-20.md:25-60 · git diff 1437b8bff..9328d5cef -- consonance/src-tauri/src/mcp.rs · mcp.rs :233-258, :682-690, :693-800, :2010-2017, :2096-2108 on d749-baton · lap_holders.rs :354-362 · mutants-pass3.js/.txt · mutants-e.txt · git show b2722ea95
NEXT: Harmonia land baton then review when this hand-back is delivered
