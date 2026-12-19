# Hand-back: D743 recall-control (pane E, 2026-12-19)

VERDICT: HOLD

**RED.** P's pass 4 (1bf782164) on the sealed exam: positives **1 of 4** (P1 HIT rank 1), quiet **1 of 4** (only Q4, which never reaches a reader). The bar (top 3 on all four, at most one on any quiet) is missed on 6 of 8. Per the packet, recall lands its record only.

Packet: `exo_memory/loop/packet_d743_pass9_2026-12-19.md`, node recall-control. Hook: P's commit 1bf782164, as named in P's hand-back line 5. Tier: a read and a run.

## The finding, in three lines
- **The scout said NONE on none of the 7 messages that reached it**, Q1-Q3 included. So the quiet cap (`QUIET_K`) never came into play: `k 3` on every row. P's item 3 was not reached in this exam.
- **Lane B did not bring the missing sources in.** In the labelled diagnostic, P3's and P4's targets are in neither lane. P2's target file entered lane B at :199, still outside its span. Lane A is byte-equal to the rerun's pool on all four.
- **The cut-prefix drop is still there.** In the diagnostic, Q1's reader named `packet_l380_restart_sweep_A_2026-12-15.md:9`, which is the pool's `exo_memory/loop/…:9` with its directories cut off. It was dropped. P's wrapper strip does not catch it (as the rerun said, and as I posted at 21:10Z). It cost nothing on the score this time: Q1 still showed 2.

## The table: D742, the rerun, and this control (scored runs, mode A; paths under `exo_memory/`)
| msg | D742 (0582e4e8f) | rerun (0582e4e8f) | control (1bf782164) | moved vs both? |
|---|---|---|---|---|
| P1 | HIT rank 2 | HIT rank 1 | **HIT rank 1**: librarian/2026-12-16.laptop.md:112-115, librarian/2026-12-14.laptop.md:117-120, librarian/core.md:5-8 | the same 3 picks as the rerun |
| P2 | MISS (silent, 3 dropped) | MISS | **MISS**: third_place/QUANTIZE_the_room_2026-09-21.md:4-7, librarian/2026-11-21.laptop.md:384-387, loop/packet_l384_pane_scroll_2026-12-16.md:13-15 | no (2 of 3 the rerun's) |
| P3 | MISS | MISS | **MISS**: librarian/2026-11-04.md:79-81, loop/handoff_how_handoffs_work_2026-11-04.md:6-9, librarian/2026-12-16.laptop.md:16-19 | no: D742's exact three |
| P4 | MISS | MISS | **MISS (1 passage)**: handback/p-l387-tips-O_2026-12-16.md:55-58 | no; the reader named one |
| Q1 | pass (3 dropped) | FAIL (3) | **FAIL (3)**: pinned/main.md:37-40, librarian/2026-12-16.laptop.md:25-28, loop/handoff_lighthouse_2026-12-16-L.md:4-7 | the same as the rerun |
| Q2 | FAIL (3) | pass (3 dropped) | **FAIL (3)**: librarian/2026-11-26.laptop.md:16-19, librarian/2026-09-20.md:8-10, librarian/2026-08-31.md:892-894 | **pass → FAIL** vs the rerun |
| Q3 | FAIL (3) | FAIL (3) | **FAIL (3)**: librarian/2026-12-06.laptop.md:125-128, handback/p-l300-sync-P_2026-12-06.md:13-16, loop/handoff_lighthouse_2026-12-16-L.md:31 | no |
| Q4 | pass (no reader) | pass | **pass** (under 2 content words: no scout, no reader) | no |
| **score** | pos 1/4, quiet 2/4 | pos 1/4, quiet 2/4 | **pos 1/4, quiet 1/4** | quiet one worse |

Read across the three runs:
- Every quiet "pass" in the earlier runs among Q1-Q3 was a drop. This run dropped nothing (named 3, dropped 0 on all 7). So it shows the reader's answers plainly: 0 of 9 quiet firings across the three runs were answered NONE.
- The drop fix is not what moved the score. All seven answers this run were `[exo_memory/…:N]`, and D742's hook already stripped a leading `[`. inferred: the quiet count fell because no drop happened to save one this time, not because of P's change.

## The scout and the reader, from the ledger (`data-A/recall_ledger.jsonl`, 8 rows)
- **The scout.** Status ok on all 7. Verdict `words` on all 7: in the hook, that means not NONE (REACH, or no verdict word; `recall.js` :317). 19-31 words, 2.1-5.2 s.
  - The diagnostic run: `words` on 4 of 4 as well.
  - So 0 of 11 scout calls said NONE. 6 of those 11 were quiet messages: Q1-Q3 scored, and Q1 in the diagnostic.
- **The reader.** Status ok on all 7. Pool 72 on all 7 (48 from lane A, 24 from lane B), `k 3`. Named 3, dropped 0, except P4 (named 1).
  - `reader.answer` was kept on every row (P's item 2 works: the raw labels are now readable).
- **Cost and time.** **$0.0275 for the 7 firings**, $0.0035-0.0041 each, cold cache (cache_read 0). The rerun's per-message cold figure was about $0.0022-0.0028.
  - Row `ms` 7,539-13,457, against the rerun's 4,526-7,455 ms wall. Both are inside `BUDGET_MS` 25 s.

## The diagnostic: a second, labelled run, not the score
`mkdiag743c.js` copies 1bf782164 with one added line in `buildPool` that writes lane A's and lane B's labels to `$E_DIAG`. The raw answer needs no line now, because it is on the row. It ran on P2, P3, P4 and Q1, as in D742 and the rerun: rc=0, exits 0, stderr 0. `lanes.js` reads the targets with D734's own TARGET/FILE rules (`e-d734/replay/score.js` :9-22, taken verbatim).
- checked: `node lanes.js` gave these results.
  - **P2:** no target in A or B. Its file is at A #24 `third_place/2026-09-15.md:211`, as before, and at B #24 `:199`. Both are outside the target span.
  - **P3:** none in A or B, not even its file at any line.
  - **P4:** none. 0 `handback/` labels in the whole 72.
  - **Q1:** has no target, as expected.
  - Lane A equals the rerun's 48 byte for byte on all four.
- **The rule can go red (varied, not repeated).** I planted each target's own label. P2's, P3's and P4's rules each fire on it. P2 and P3 do not fire 400 lines off, and P4 does not fire on another handback path.
- **Lane B differs on every run.** The scout's words digest differs between the scored run and the diagnostic on 4 of 4 (`words_sha256`). So the scored run's lane B is not the one the diagnostic saw. The diagnostic is one sample of lane B, not the scored pool.
  - The scored P4 pick, a handback, came from a lane B that the diagnostic did not reproduce.
  - inferred: a second model call adds a second source of run-to-run variance to the pool itself, not only to the pick.
- **Diagnostic answers.**
  - P2: QUANTIZE :4, 2026-11-21.laptop :384, to_the_third_place_2026-11-13 :3. All MISS.
  - P3: 3 labels, none a target.
  - P4: librarian 12-16 :2, 12-15.laptop :147, 12-14.laptop :99. None a target.
  - Q1: 3 named, 1 dropped (the cut prefix above), 2 shown.

## General form
Two judges that both lean "reach" do not make a quiet gate. A NONE has to be shown to fire on the quiet set before it can cap anything. And a scout's guessed words did not bridge the vocabulary gap for P3 and P4 in the one sample read. Before the next picker change, measure two things off the exam: how often the scout says NONE on plain go-aheads, and whether *any* lane-B sample holds P3's or P4's source.

## How it was run, each figure beside its command
- **The pin.** `git cat-file -t 1bf782164860d29457077868b7130508a3f86126` → commit. `git rev-parse 1bf782164…:consonance/hooks/recall.js` and `git hash-object recall-1bf782164.js` → both **b1bf670ebf4bbbcc79cfa9a1d123938d27f97d03**, the blob P named. `git log abaafb73d..1bf782164` → P's 3 commits.
- **The messages.** The rerun's `messages.json`. checked: `cmp` against D742's and D734's copies → the same bytes. It stays in scratch.
- **The cuts.** The rerun's six worktrees, reused.
  - checked before the run: each one is at its sha, `status --porcelain` is empty, and its `.md` count equals `ls-tree` (5457 or 5458).
  - checked: `run.log` → lap files absent on all six (`[]`). Mode A set 5457/5458 and unknown 0, on all 8.
- **The script.** `run743c.js` is the rerun's `run743.js` with the hook path changed and the cut folder read from the rerun's folder (`WTS`). `diff` shows only those hunks and a header line.
- **The scorer.** `score743c.js` is `score743.js` with its output names changed and a row-count check added (8 = 8).
  - Varied, not repeated: run on the rerun's outputs, it gives the rerun's `score743.json` back, all 8 rows identical (`score743c-check.json`).
- **The run.** `heavy-run.js --run --priority belownormal --cmd "d743 E recall-control exam" -- node …/run743c.js`, in the background → rc=0.
  - Exits 0 ×8. Stderr 0 B ×8. Out bytes 1797, 1632, 1797, 1259, 1797, 1759, 1287, 0.
  - Before it: `--wait-game` → no game of his. `--status` → no hold, both slots free. Timing locks → 0. I checked these again before the diagnostic.
- **The exam stays sealed.** No constant, prompt or file of P's was changed. I opened no target file; the target paths stay out of this hand-back. I read the outputs and did not tune on them.

## Corrections, mine
- My first `lanes` one-liner sliced D734's scorer from `const TARGET` to `const cover`, but `cover` comes before TARGET (:9 vs :11). That threw before printing anything. I redid it as `lanes.js` over lines 9-22, then checked it on planted labels (above).

## Left out, and why
- Q2 and Q3 were not run under the diagnostic. The set stays P2, P3, P4, Q1 for comparison with D742 and the rerun. Their scored answers are on the rows now.
- No majority-of-N run, because the packet asks for the exam as sealed. Run-to-run variance is shown across the three runs above, not measured.

## Peak context
`node C:/consonance-scratch/c-d738-floor-ev/peak-since.js ~/.claude/projects/C--Consonance-instances-sibling-07b8a48f/a2122153-a37e-41a6-a86f-534267ec0565.jsonl 2026-12-19T21:35:50Z` → requests 32 | first 33,813 | **peak 85,723 tokens**. This node only, read before this file was written.

## Left on disk
- **Removed:** the six cut worktrees under the rerun's folder. Each was clean, then `git worktree remove` with no `--force`. checked: `git worktree list | grep -c …wt-` → 0. I read the board first: no remove-nothing row.
- **In scratch, `C:/consonance-scratch/e-d743-recall-control-ev/`:**
  - the pinned hook and the diag copy;
  - `messages.json` (his words, scratch only);
  - `home-*`, `data-A/` and `data-D/` (the ledgers), `out-A/` and `out-D/` (room text), and `diag/` (the lane labels).
  - The rerun's scratch folder is kept as it was, without its worktrees.
- **In the repo, `_evidence/`:** `run743c.js`, `score743c.js`, `score743c.json`, `score743c-check.json`, `mkdiag743c.js`, `rundiag.js`, `lanes.js`, `run.log` and `rundiag.log`. checked: no 5-word run of any of his messages is in them → 0 hits over 9 files (the check fires on a planted run).
- **P's worktree `C:/consonance-scratch/p-d743-recall`** is P's, and I left it alone. **My worktree `C:/consonance-scratch/e-d743-recall-control`** (branch `d743-recall-control-E`) holds this record. My rerun worktree also stays until the landing.
- Nothing is running. Carry: `p-d743-recall-control-E_2026-12-19_evidence/carry.md`.

BASE: C:/consonance-scratch/e-d743-recall-control abaafb73d
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d743_pass9_2026-12-19.md · C:/consonance-scratch/e-d743-recall-rerun/exo_memory/handback/p-d743-recall-rerun-E_2026-12-19.md · C:/consonance-scratch/p-d743-recall/exo_memory/handback/p-d743-recall-P_2026-12-19.md · C:/consonance-scratch/e-d743-recall-control-ev/recall-1bf782164.js :100-111, :240-258, :300-330, :355-390 · C:/consonance-scratch/e-d743-recall-rerun-ev/run743.js, score743.js, mkdiag743.js, rundiag.js · C:/consonance-scratch/e-d734/replay/score.js :9-22 · C:/consonance-scratch/e-d743-recall-control-ev/run.log, rundiag.log, data-A/recall_ledger.jsonl, data-D/recall_ledger.jsonl, diag/*.json · heavy-run.js --wait-game, --status · read_board
NEXT: Harmonia land D743's recall record only (RED control; branch d743-recall-P kept) when recall-control is handed on
