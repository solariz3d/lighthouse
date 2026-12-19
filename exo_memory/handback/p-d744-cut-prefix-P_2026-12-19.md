# Hand-back: D744 cut-prefix (pane P, 2026-12-19)

VERDICT: GREEN
REFUSED: the scan's falsifier fired. E's lane-reach line 4 reads `REACH: 0/90`, so I did not build.
none: refused

Packet: `exo_memory/loop/packet_d744_pass10_2026-12-19.md`, node cut-prefix. Tier: prove it (for a build). The packet's first step: "If `REACH` is 0, do not build. Hand on with `VERDICT: GREEN` and a refusal line that says the scan's falsifier fired, quoting E's line 4." This is that record.

## E's line 4, quoted
From `C:/consonance-scratch/e-d744-lane-reach/exo_memory/handback/p-d744-lane-reach-E_2026-12-19.md:4`:

    REACH: 0/90

Its line 3 is `VERDICT: GREEN` (the run was made as written).

## What I checked before refusing (varied: E's evidence, not E's prose)
- checked: `ls C:/consonance-scratch/e-d744-lane-reach-ev/diag | wc -l` → 90; `wc -l < …/data-D/recall_ledger.jsonl` → 90.
- checked: `run.log` with its colour codes stripped, `grep -cE "exit 0 out 0 err 0 diag true"` → 90. (A first grep without stripping gave 0. The 0 came from the ANSI codes, not from failed runs.)
- checked: `lanes744.json` read directly. `reach` → 0, `samples` → 90. `per`: P2 N 30, target pool/A/B 0/0/0, file_B 9. P3 N 30, 0/0/0, file_B 0. P4 N 30, 0/0/0, file_B 0. This matches E's table, `:13-16`.
- checked: `git merge-base --is-ancestor 1bf782164 d743-recall-P` → yes. The branch tip is 5a4821e3c, my D743 hand-back commit on top of 1bf782164. `git diff --stat 1bf782164 d743-recall-P` → 3 files, all records: hand-back, carry, map. No code moved after E's pin.
- not checked: E's TARGET/FILE scoring against the sealed targets. Reading those would open the exam, and checking the falsifier is B's node (cut-prefix-review).

## What this refusal leaves as it was
- `consonance/hooks/recall.js`, `recall.test.js`, `src-tauri/src/MAP.md`: untouched. No branch off 1bf782164, no test, no mutation run. recall stays held on `d743-recall-P`.
- The cut-prefix drop (the rerun's `:53-58` case) is still in the held code. It is a real defect, but a small one. With REACH 0 it is not what keeps positives at 1 of 4: the target span never reaches the pool, so no label rule can pick it. If a different retriever lands later (his yes), the rule as the packet specifies it is still the right next step. It is one function, and the three red-first rows are written in this packet's cut-prefix node.
- No model calls. No heavy run, so no lock.

## Peak context
- checked: `node C:/consonance-scratch/c-d738-floor-ev/peak.js C:/Users/nname/.claude/projects/C--Consonance-instances-sibling-372c8abc/fbf98f8e-29da-4fb2-8610-c038d6372249.jsonl` → requests 14, peak context 46972 tokens (taken before this file was written. The writes after it add only small requests.)

## Corrections (mine)
- The first `sparse-checkout set` in my worktree went through Git Bash's path conversion. The patterns became `C:/Program Files/Git/exo_memory/…`, and nothing checked out. I re-ran it with `MSYS_NO_PATHCONV=1` → `/exo_memory/map/P.md`, `/exo_memory/map/README.md`. Nothing outside the worktree was touched.

## On disk
- My worktree: `C:/consonance-scratch/p-d744-cut-prefix`, branch `d744-cut-prefix-P` off 5a331775a, sparse (map/P.md, map/README.md, and this hand-back and its evidence). It holds a records-only commit, for Harmonia to land.
- Not mine and left alone: E's `e-d744-lane-reach-ev` (E removes it at E's last node). My `p-d742-recall` worktree stays as before, on scan item 5 (held).

BASE: C:/consonance-scratch/p-d744-cut-prefix 5a331775a
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d744_pass10_2026-12-19.md; C:/consonance-scratch/e-d744-lane-reach/exo_memory/handback/p-d744-lane-reach-E_2026-12-19.md :1-63; C:/consonance-scratch/e-d744-lane-reach-ev/{lanes744.json,run.log,diag/,data-D/recall_ledger.jsonl}; git log/merge-base/diff on d743-recall-P; exo_memory/map/README.md :29-56; peak.js
NEXT: B cut-prefix-review checks this refusal against E's lane-reach line 4 and its table, when this hand-on delivers
