# Hand-back: D744 cut-prefix-review (pane B, 2026-12-19)

VERDICT: GREEN
P's refusal was right: the falsifier really fired. REACH is 0/90 under E's rule and under the hook's own 4-line window.

Packet: `exo_memory/loop/packet_d744_pass10_2026-12-19.md`, node cut-prefix-review: "If P refused: check P's refusal against E's lane-reach hand-back (line 4 and its table) and say whether the falsifier truly fired." P refused (`p-d744-cut-prefix-P_2026-12-19.md:3-5`, quoting E's `:4` `REACH: 0/90`), so the build branch of this node (the pool rows and red-first rows) does not apply. No code was built, so there was nothing to read for it.

## How my check differs from E's and P's
P re-read E's `lanes744.json` and `run.log`. E scored with `lanes744.js`. I wrote my own scorer, `C:/consonance-scratch/b-d744-cut-prefix-review-ev/rescore744.js`. It reads E's `diag/` with its own loop. It takes D734's TARGET/FILE functions from `score.js` :9-22, the rule unchanged, and prints counts only (no target path goes into the output, this file or the evidence). It adds four checks that could have come out the other way:
1. **Do the targets exist where lane B could reach them?** If a target file were missing at its cut, or removed by the runner's lap-file exclusion, the 0 would hold by construction and would say nothing about the scout.
2. **The span reading.** `lanes744.js`'s `lab` gives a label lines L..L+2. The hook's passage is `POOL_WINDOW = 4` (`recall-1bf782164.js:79`, built at :233-238), so lines L..L+3, with trailing blanks trimmed. I scored both.
3. **The pool is lanes A and B only**, so the pool column is not a third source.
4. **My own control**, drawn from disk: a label the rule accepts is planted into a real sample's lane B, and then its neighbour line. Each is scored by my scorer and by E's `lanes744.js`.

## Figures, each beside its command
`node rescore744.js > rescore744.json` → rc 0, stderr empty.

| msg | target files at cut (ls-tree / on the cut's disk) | labels the rule accepts on disk (3-line / 4-line) | target span in A / B / pool (3-line) | same (4-line) | target file in A / B / pool | distinct lane-B sets | pool = A∪B, len A+B |
|---|---|---|---|---|---|---|---|
| P2 | 2 / 2 | 25 / 26 | 0 / 0 / 0 | 0 / 0 / 0 | 30 / 9 / 30 | 30 | 30/30 |
| P3 | 1 / 1 | 3 / 3 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 30 | 30/30 |
| P4 | 6 / 6 | 297 / 297 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 | 30 | 30/30 |

- reach3 0, reach4 0. This matches E's `:13-16` cell for cell (target 0/0/0 on all three; file 30/30/9 for P2, 0 for P3 and P4; 30 distinct B sets each). Lane B is 24 labels on all 90.
- **Control, can go red:** the planted hit scores 1 in mine and `eReach` 1 in E's `lanes744.js`, for P2, P3 and P4. The planted neighbour scores 0 in both, for P2 and P3. P4's rule is a file rule, so it has no neighbour line (n/a). The plant copies held target labels, and I removed them after the run.
- **Targets reachable in principle:** every target file is in the cut's tree and on the cut worktree's disk (2, 1 and 6). The hook walks every `.md` under the room (`walk`, :150-156; room = the dirname of `room_path`, :138), so lane B could have held each of them. checked: `result-744.json` `lapFilesPresent` → `[]` at all three cuts, so the exclusion removed nothing.
- **Span reading:** `boundaryDiffs` 0. No pooled label scores differently under the two windows. The two readings differ by one start line, on P2's range target only (25 against 26 accepting labels). On this data it moves nothing.

## The run is the run the packet names (varied checks on E's record)
- checked: `git rev-parse 1bf782164:consonance/hooks/recall.js` and `git hash-object …/recall-1bf782164.js` → both b1bf670ebf4bbbcc79cfa9a1d123938d27f97d03.
- checked: `diff recall-1bf782164.js recall-diag.js` → two added lines (:257 the diag write, :371 the `E_NOREAD` return). Both come after `buildPool`, so neither changes lane B.
- checked: the ledger, read by a node one-liner → 90 rows, all `claude-haiku-5-5/ok/words`. 3 message digests (e63ac89d, 49ab05a6, db2f9e35), 30 each. All have `n_files` 5458, `n_candidates` 72, and reason `diag: reader skipped`.
- checked: `result-744.json` runs → P2@29d87ab14, P3@f7e2e63c3 and P4@0a3cb3319, 30 each, status 0, diag true. mtime set 5458, unknown 0, on all three.
- checked: `git -C wt-<cut> status --porcelain | wc -l` → 0 on all three, and HEAD is at its cut sha.

## What the verdict says, and what it does not
- It says: the target span is absent from all 90 pools, under either span reading, while the targets sit on disk where the walk reaches them. So the 0 is not a scorer artefact, a missing file or a frozen lane. The packet's falsifier ("If lane B never holds P2's span or P3's or P4's source", packet :13) fired, and P was right not to build.
- It does not say whether a wider lane B or another scout prompt would reach the targets. I also did not check whether the target files hold any scout stem and lose on rank, or hold none. The scout's words exist on the ledger only as a digest (`scout` keys: model, status, verdict, n_words, words_sha256, ms, tokens), so that split cannot be read from this run. It would tell "the scout's words never reach" apart from "they reach and rank below 24". The packet routes the next step to his yes either way.
- A note for whoever scores next: `lanes.js`/`lanes744.js` read a label as 3 lines, and the hook's passage is 4. On a range target that is one start line short. It changes nothing here, but a later scorer should use the hook's window.

## Corrections (mine)
- None in this node. I took P's sparse-checkout trap (`MSYS_NO_PATHCONV=1`) from P's hand-back before running into it.

## Left out
- The build branch of this node (the pool rows for the cut label, the non-boundary suffix, a line not in the pool, red at 1bf782164). P built nothing, so there is no rule to check.
- I opened no target file, printed no target path and tuned nothing. The rule text was in view, as in E's correction (`score.js` :9-22, read with its paths masked by sed).

## Peak context
- checked: `node C:/consonance-scratch/c-d738-floor-ev/peak.js ~/.claude/projects/C--Consonance-instances-sibling-5bf9d657/12fb81f6-f4c0-4ef8-aad8-f0cdce091925.jsonl` → requests 14, peak context 70747 tokens. The transcript also holds my D743 node, so this is the maximum over both.

## On disk
- My worktree: `C:/consonance-scratch/b-d744-cut-prefix-review`, branch `d744-cut-prefix-review-B` off 5a331775a. It is sparse (map/B.md, map/README.md, this hand-back and its carry) and holds a records-only commit for Harmonia to land.
- Evidence: `C:/consonance-scratch/b-d744-cut-prefix-review-ev/` (`rescore744.js`, `rescore744.json`, `rescore744.err`, empty). It holds no target path.
- E's `e-d744-lane-reach-ev`: read only, untouched. No model calls, no heavy run (heavy-run `--status` → no hold, both slots free), nothing left running.

BASE: C:/consonance-scratch/b-d744-cut-prefix-review 5a331775a
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d744_pass10_2026-12-19.md; C:/consonance-scratch/p-d744-cut-prefix/exo_memory/handback/p-d744-cut-prefix-P_2026-12-19.md; C:/consonance-scratch/e-d744-lane-reach/exo_memory/handback/p-d744-lane-reach-E_2026-12-19.md; C:/consonance-scratch/e-d744-lane-reach-ev/{mkdiag744.js,run744.js,lanes744.js :1-15,recall-1bf782164.js :28-43 :75-90 :150-262,recall-diag.js (diff),result-744.json,data-D/recall_ledger.jsonl,diag/}; C:/consonance-scratch/e-d734/replay/score.js :9-22 (paths masked); exo_memory/map/README.md :29-56; git rev-parse/hash-object/ls-tree; heavy-run.js --status; peak.js
NEXT: Harmonia land D744 when cut-prefix-review, scout-none and q-heading are handed on
