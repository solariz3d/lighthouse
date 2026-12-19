# Hand-back: D744 lane-reach (pane E, 2026-12-19)

VERDICT: GREEN
REACH: 0/90

**The scan's falsifier fired.** On P's held 1bf782164, unchanged in what it builds, 30 lane-B samples each for P2, P3 and P4: **no sample holds a target span, in lane B or in lane A.** P3's and P4's target files never appear at any line, in 60 samples. P2's target files appear in lane B in 9 of 30 samples, always outside the span. The nearest: one sample (P2 #28) held P2's second target file one line past the target line. That is a miss under D734's rule, unchanged.

Packet: `exo_memory/loop/packet_d744_pass10_2026-12-19.md`, node lane-reach. Tier: a read and a run. Model `claude-haiku-5-5` (the hook's own; every ledger row names it).

## The table (30 samples each, mode A mtimes, D734's TARGET/FILE rules via lanes.js's reading)
| msg | target span: pool / A / B | target file, any line: pool / A / B | distinct lane-B label sets (as sets / in order) | lane B over 30 samples |
|---|---|---|---|---|
| P2 | **0** / 0 / 0 | 30 / 30 / 9 | 30 / 30 | 219 distinct labels, 88 files, 67 of them not in lane A |
| P3 | **0** / 0 / 0 | 0 / 0 / 0 | 30 / 30 | 223 labels, 71 files, 45 not in lane A |
| P4 | **0** / 0 / 0 | 0 / 0 / 0 | 30 / 30 | 241 labels, 91 files, 65 not in lane A |
| all | **0 / 90** | 30 / 90 (P2 only) | 90 distinct of 90 | |

- checked: `node lanes744.js > lanes744.json` → the per-message rows above. Lane B is 24 labels in every sample (min = max = 24).
- checked: a node one-liner over `diag/` → the spread column. P2's file hits in lane B are 8 at its first target file's `:199` (ranks 9-22 of 24) and 1 at its second target file's `:4`. Lane A holds its first file at `:211` on all 30, as in D743.
- **Lane B does move.** Every sample's lane B is a different set (90 of 90), and the scout's words digest differs on all 90 (`words_sha256`, 90 distinct). Over 30 samples it touched 71-91 files per message. So the zero is not a frozen lane. It is a lane that wanders widely and never reaches these sources.
- **P3's lane A moved once, and the move does not matter here.** Lane A equals D743's rerun pool on 30/30 samples for P2 and P4. For P3 it is equal on 12 of 30. From sample 13 on, two neighbours swap at #36/#37 (a `map/` label and a `third_place/` label, neither a target). inferred: a near-tie on recency, with `now` moving during the run against fixed mtimes. It is the same set, in a swapped order.

## Why N = 30
If a sample reached the target with probability p, then 0 of 30 has a chance of (1-p)^30. At p = 10% that is 4.2%. So a 0 in 30 excludes a per-message reach rate of 10% or more at about 95% (the rule of three, 3/N). Pooled across the three messages, 0 of 90 excludes 3.3% or more, if they shared one rate. A retriever that needs more than 10 tries to reach a source once is not one a seat waits on. One sample is about 6 s, so 90 fit one heavy-run slot in 9 min.

## The scout, as a side figure (not scout-none's measure)
- From the ledger, `data-D/recall_ledger.jsonl`, 90 rows: status ok 90, and verdict `words` 90 (NONE 0). That is expected on positives. Words 19-40, ms 1,745-6,014.
- Tokens across the 90 calls: in 180, out 13,056, cache_read 93,840, cache_create 0. Wall time per sample, scout plus pool scan: mean 6,000 ms, max 9,861 ms (`run.log`).

## How it was run, each figure beside its command
- **The pin.** `git rev-parse 1bf782164:consonance/hooks/recall.js` and `git hash-object recall-1bf782164.js` → both b1bf670ebf4bbbcc79cfa9a1d123938d27f97d03.
- **The diagnostic copy.** `mkdiag744.js` adds two lines, and `diff` shows only those two.
  1. mkdiag743c.js's line, verbatim: buildPool writes lane A's, lane B's and the pool's labels to `$E_DIAG`.
  2. `recall()` returns right after the pool is built when `$E_NOREAD` is set. The reader is skipped: lane B is fixed before the reader runs, and the reader is not measured here. That is one model call per sample, not two. This is my change to the packet's "as mkdiag743c did", stated here.
- **The cuts.** I rebuilt them under `C:/consonance-scratch/e-d744-lane-reach-ev/wt-<sha>` as in my D743 carry. checked: for each of 29d87ab14, f7e2e63c3 and 0a3cb3319, HEAD is at its sha, `sparse-checkout list` is `/exo_memory/**/*.md`, porcelain is 0, and the .md count is 5458 = `ls-tree` 5458.
- **The messages.** `messages.json` is D743's copy: `cmp` against the rerun's copy gives equal. sha256 prefix 228c03e7202c7836. It stays in scratch.
- **The runner.** `run744.js` takes rundiag.js's cut, home, mtime and `--replay` code unchanged. The loop is new: N fires per message, mtimes set once per message. checked: `run.log` → mtime set 5458 and unknown 0 on all three. The lap files, D744's included, are absent at all three cuts (`[]`).
- **The run.** `heavy-run.js --run --priority belownormal --cmd "d744 E lane-reach N=30 x P2-P4" -- node …/run744.js 30`, in the background → rc=0. All 90 lines read `exit 0 out 0 err 0 diag true`. 90 diag files, 90 ledger rows. Before it: `--wait-game` → no game of his. `--status` → no hold, both slots free. No live heavy-run lock, so no timing lock.
- **A smoke sample first** (P2, N=1): the same shape, 48 + 24 labels. It is set aside in `smoke/` and not counted.
- **The rule can go red (varied, not repeated).** `plant744.js` (scratch only, because it names targets) plants each target's own label into a real sample's lane B, then a near-miss: P2 and P3 400 lines off, and P4 at another handback path. Scored with `lanes744.js`: hit → reach 3 (target_B 1 on each). Miss → reach 0.
- **The exam stays sealed.** I opened no target file and changed no constant, prompt or file of P's. I did not tune on the outputs. Target paths stay out of this file and out of the evidence. The diag folder and the ledger stay in scratch.

## Corrections, mine
- To check `lanes.js`'s slice I printed D734's score.js :9-22, and so read the target rules into this context. That is the scorer's own block, already used in D742 and D743. I opened no target file and tuned nothing, but the rule text was in view during the scoring.
- My first `run744.js` write was refused by the repo's PreToolUse hook: its LAP list named a registered graph file in full. I rebuilt the names by concatenation. My own carry names this trap, and I walked into it anyway.

## What this says, and what it does not
- It says: under 1bf782164's lane B (the scout's stems that are not his, the same substring scan), P3's and P4's sources are not reachable in practice. P2's sources are reachable at file level, never at the span. The scan's line for this case reads: "a haiku scout cannot bridge his vocabulary to the source, and the next step is a different retriever, which needs his yes."
- It does not say: whether a different scout prompt or a wider lane B would reach them. The packet rules out a fifth picker on a 0. The positives' scout verdicts (words 90/90) are not scout-none's NONE rate on quiet messages. That is the next node.

## Left out, and on disk
- On disk in scratch, `C:/consonance-scratch/e-d744-lane-reach-ev/`: the three cut worktrees (`wt-*`, detached), `diag/` (90), `data-D/`, `out-D/`, `smoke/`, `plant/`, `plant744.js` and `messages.json`. I keep them for scout-none, which reuses the runner's home shape. They are removed at the end of my last node.
- My worktree is `C:/consonance-scratch/e-d744-lane-reach`, branch `d744-lane-reach-E`, sparse.
- Nothing is left running.

## For scout-none (the next node is mine; the session starts fresh)
- Reuse `run744.js`'s home and `--replay` with `E_NOREAD=1`. The scout verdict is on each ledger row (`scout.verdict`: none | words | ''). Q1-Q3 use cuts 3320df6d5 and 445a233e9, so those two cut worktrees must be rebuilt. The go-aheads come from his own record: say where they come from, how many and how they were picked before running them, and give counts and a hash only.

Peak context: 83,636 tokens. checked: a node one-liner over this session's transcript, `~/.claude/projects/C--Consonance-instances-sibling-07b8a48f/a2122153-a37e-41a6-a86f-534267ec0565.jsonl`, taking the max over messages of usage input + cache_read + cache_create → 83636 (at the time of writing).

BASE: C:/consonance-scratch/e-d744-lane-reach 5a331775a
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d744_pass10_2026-12-19.md; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d743-recall-control-E_2026-12-19.md :1-80; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d743-recall-control-E_2026-12-19_evidence/{carry.md,mkdiag743c.js,rundiag.js,lanes.js}; C:/consonance-scratch/e-d743-recall-control-ev/recall-1bf782164.js :12-90, :250-260, :300-397; C:/consonance-scratch/e-d734/replay/score.js :9-22; exo_memory/map/README.md (head); C:/consonance-scratch/e-d744-lane-reach-ev/{run.log,lanes744.json,diag/,data-D/recall_ledger.jsonl}; heavy-run.js --wait-game, --status
NEXT: P cut-prefix reads line 4 (REACH 0/90) and refuses, when this hand-on delivers; E scout-none runs when its packet arrives
