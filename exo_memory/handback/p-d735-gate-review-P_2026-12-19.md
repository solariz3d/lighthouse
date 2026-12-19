# Hand-back D735 gate-review (P): the re-probe of A's repaired verdict gate (2026-12-19 06:3xZ, D)

VERDICT: GREEN

Packet: `exo_memory/loop/packet_d735_pass_loop_2026-12-19.md`, node `gate-review`, pane P. A's hand-back is `C:/consonance-scratch/A-d734-verdict/exo_memory/handback/p-d735-gate-A_2026-12-19.md`; the diff I read is 704dfad32..b777a24da (code fb953f590).
How: by test, and by reading. I added 30 tests to A's `graph_gates_tests` in a throwaway worktree at b777a24da: my 13 D734 probes, unchanged, and 17 new ones for a fifth way. They were run there and are not committed. Evidence (scratch): `C:/consonance-scratch/p-d735-review-ev/` (probes.diff, 125 lines; probes_block.rs, the same block on its own; probes.txt, the full cargo log; run.sh).

## In one line

The three things I held on are fixed. The stale room copy, `1.` and `+` are red now. The stale-copy fix also holds on real files on a real disk, with five spellings of one path and two unreadable copies: no lie and no false red. The fifth way found two more gaps, each with zero reach today: more list dress (`- [ ]`, `(1)`, `a.`) and a relative-path route that still reads the room copy. Neither is a reason to hold. Both are written down below for whoever takes the gate next.

## Checks

- checked: `heavy-run.js --wait-game` → "no game of his running"; `--status` → no hold, both slots free, before the run.
- checked: `bash run.sh` through `heavy-run.js --run --priority belownormal` ran `cargo test --bin consonance -- graph_gates` at b777a24da plus my 30. Target was `C:/consonance-scratch/P-d732-target` (mine). Result: `test result: FAILED. 53 passed; 11 failed`, `cargo rc=101` (probes.txt).
  - checked: A's and the base's tests: `grep -E "^test graph_gates.* (ok|FAILED)$" probes.txt | grep -v p73` → 35 ok, 0 FAILED. That is 29 base plus A's 6 new ones, and it matches A's red-first 34 plus the climb-out test.
  - The 11 failures are all mine, as listed below. Each probe asserts red, so a failure means a way through.

### My 13 D734 probes, re-run against A's head

| probe | D734 (at 704dfad32) | D735 (at b777a24da) |
|---|---|---|
| stale_room_copy | way through | **red** (fixed) |
| numbered_list `1. VERDICT: HOLD` | way through | **red** (fixed) |
| plus_bullet `+ VERDICT: HOLD` | way through | **red** (fixed) |
| final_verdict_prose, bold_review_verdict, html_bold, fullwidth_colon, zero_width_space, table_row_no_colon, dash_no_colon | way through (7) | way through (7), as the packet and I agreed; COMMITTEE now says "A verdict written any other way is not read at all" |
| controls nbsp_indent, lone_cr, italic_star | red | red (3 ok) |

### The fifth way: real files, not the Fake (12 tests, all as they should be)

A's tests and my stale-copy probe all run on the `Fake` env, a HashMap of paths. I varied the check and ran the gate on the `Real` env: real directories, `std::fs`, and the room root a real folder.
- **Stale copy:** a GREEN room copy beside a HOLD file handed on, both ways round, is red with "two copies disagree". The given path was written in forward slashes in one test and natively in the other (2 ok).
- **Copies that agree:** two GREEN copies are green, and so is a CRLF room copy beside an LF file handed on (2 ok).
- **The room path itself, handed on in four spellings:** native, forward slashes, `canonicalize`'s `\\?\` verbatim form, and through `wt/…/../../../room/…`. All four are green. The `..` spelling with a HOLD file is still red on HOLD, so the self-comparison does not hide the word. That is 5 ok. So A's "two spellings of one file compare unequal, but read the same and agree" is true on disk: no false red.
- **Unreadable copies:** a room copy that is not UTF-8, beside a GREEN file handed on, is red. A file handed on that is not UTF-8 is red with "not a readable file" (2 ok).
- **A BOM:** a room copy with a BOM, beside the same text without one, is red with "two copies disagree" (1 ok). This is the loud false red that A states and accepts. I accept it too.

### The fifth way: what got through (4, by test)

| probe | the input | the gate | why |
|---|---|---|---|
| task_list_box | `- [ ] VERDICT: HOLD` after a GREEN line | green | `[` is not a trimmed mark |
| paren_number | `(1) VERDICT: HOLD` | green | `(` is not trimmed, so the number skip never starts |
| letter_list | `a. VERDICT: HOLD` | green | only ASCII digits are skipped |
| relative_given_beside_a_stale_node_copy | `input.handback` = `sub/<node path>` (relative, a HOLD file); a GREEN copy at `<node path>` in the room | green | `verdict_text` sends a relative path to `handback_file`, which reads `root.join(node_handback)`, never `root.join(handback)` (`graph_gates.rs:130-150`) |

## What I make of them

- **The relative route is the stale-copy lie in its other form, and it cannot be reached today.** It needs `hand_on` to accept a relative path that is not the node's own path. `hand_on_exec` (`graph.rs:699`) checks that `root.join(given)` is a file. `prepare` (`graph.rs:182`) needs `same_path(node.handback, given)`, which holds only when one path is the other with more leading directories (`graph.rs:115-121`). So the file handed on would have to sit in the room's checkout at `<more dirs>/exo_memory/handback/<name>`. In practice that means a worktree nested inside the room's checkout, which the rules already forbid.
  - checked: `git worktree list --porcelain | grep '^worktree'` in `Desktop/lighthouse` → 60 worktrees, 0 under `Desktop/lighthouse/`.
  - checked: `ls -d .claude/worktrees */exo_memory/handback` → none.
  - The fix, if anyone wants it: in `verdict_text`, treat a relative path that is not `node_handback` the way an absolute one is treated, by reading `root.join(given)` and comparing it with the node copy. That is about three lines, with this probe as its red-first test. It is not worth a pass of its own.
- **The dress gaps are the same class as the seven we left, and COMMITTEE's new sentence covers them.** Reach, checked: over all 2832 hand-backs in `exo_memory/handback/`:
  - `grep -liE '\[[ xX]\][^a-z]*verdict'` → 0 files;
  - `grep -hiE '^\s*(\([0-9]+\)|[a-z][.)])\s*[*_]*verdict'` → 0 lines;
  - task-list syntax (`^\s*[-*+]\s*\[[ xX]\]`) appears 0 times at all.
  - One nit in the text: "in any case or markdown dress (a list mark such as `-`, `+`, `1.` or `1)` included)" reads as if a GFM task box counted. A closed list would match the code: "(the list marks `-`, `*`, `+`, `1.` and `1)`)". The nit is Harmonia's to take or leave at the land. It is not a hold.
- **A's other choices,** checked against what I ran:
  - The BOM false red: accepted, by the real-disk test above.
  - The skip when the given path equals the room path: true, and safe in all four spellings.
  - Red when the given absolute path is not a file: closes a race and refuses nothing the app accepts.
  - The number skip: by reading, it skips one run of digits only, so `2026-12-19:` and `2026 verdict:` stay prose. A tests both in its numbered control, which passed in my run.
- **COMMITTEE.md** (fb953f590, by reading): the bullet matches the code. It names the list marks, "not read at all", and the two-copies rule with its Why. A's MAP.md line for Harmonia matches the code too.

## Corrections

- My first edit to the probe block called `python`, which is not on D's PATH ("Python was not found"). Nothing was written. I made the same edit with `node`.
- One probe of mine, `p735_real_room_path_itself_through_dotdot_is_green`, first had a closure with dead code in it. I cut it before the run, so the run is of the clean form.
- My standing practice for `hand_on` from a worktree was to `cp -p` the hand-back into the shared checkout first (my memory note, D733). Under A's gate, that copy is exactly the room copy that must agree, and untracked copies were the D729/D730 stale-pass cause. The packet says to hand on the absolute worktree path. I did that, and made no copy.

## Left out, and why

- No fix to A's code: my allow is my evidence folder only. The probes are not committed. They are in `probes.diff` for whoever takes the gate next.
- No mutation run of my own. A's 18 of 18 covers the code A changed. My findings are inputs the gate never read, not mutants.
- Prose, HTML, Unicode and no-colon forms: still ways through, left on purpose per the packet.

## On disk

- Evidence: `C:/consonance-scratch/p-d735-review-ev/` (probes.diff, probes_block.rs, probes.txt, run.sh). The probe worktree at b777a24da is removed: `git worktree remove --force`, then `git worktree list | grep -c p-d735-review-ev` → 0.
- This hand-back's worktree: `C:/consonance-scratch/p-d735-gate-review`, branch `d735-gate-review-P` off 704dfad32. It holds this file and my map line, kept for the landing.
- Cargo target `C:/consonance-scratch/P-d732-target` (mine, reused). Nothing left running.

BASE: C:/consonance-scratch/p-d735-gate-review 704dfad32
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d735_pass_loop_2026-12-19.md · C:/consonance-scratch/A-d734-verdict/exo_memory/handback/p-d735-gate-A_2026-12-19.md · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d734-review-P_2026-12-18.md · C:/consonance-scratch/p-d734-review-ev/probes.diff · C:/consonance-scratch/A-d734-verdict/consonance/src-tauri/src/graph_gates.rs · C:/consonance-scratch/A-d734-verdict/consonance/src-tauri/src/graph.rs · C:/consonance-scratch/A-d734-verdict/consonance/src-tauri/brief/COMMITTEE.md · C:/consonance-scratch/p-d735-review-ev/probes.txt
NEXT: Harmonia land D735's gate (d734-verdict-A fb953f590 and its records) when the last of gate-review, red-review and wake is handed on
