# Hand-back: D743 recall-rerun (pane E, 2026-12-19)

VERDICT: GREEN

**GREEN means the run was made as sealed. The score is the finding:** positives **1 of 4**, quiet **2 of 4**, the same counts as D742, but 3 of 8 rows changed. The reader is not deterministic at the row level even though the pool it sees is identical. Both runs reach their quiet count partly through dropped labels, not through NONE. The reader answered with labels on every quiet message that reached it: 6 of 6 scored, 2 of 2 diagnostic. **New:** the diagnostic run caught one drop with its raw answer, and the cause is not one P's item 2 names (below).

Packet: `exo_memory/loop/packet_d743_pass9_2026-12-19.md`, node recall-rerun. Hook: P's D742 commit 0582e4e8f, unchanged. Tier: a read and a run.

## The table, beside D742's (scored run, mode A; paths under `exo_memory/`)
| msg | D742 (first run) | D743 (this run) | moved? |
|---|---|---|---|
| P1 | HIT rank 2: librarian/2026-12-14.laptop.md:117-120, **librarian/core.md:5-8** | **HIT rank 1**: **librarian/2026-12-16.laptop.md:112-115**, librarian/2026-12-14.laptop.md:117-120, **librarian/core.md:5-8** | rank 2 → 1; both targets in the top 3 |
| P2 | MISS: nothing, 3 named, 3 dropped | MISS: third_place/QUANTIZE_the_room_2026-09-21.md:4-7, third_place/plan_sealed_scratch_2026-12-13.md:3-5, loop/packet_l384_pane_scroll_2026-12-16.md:13-15 | silent → 3 picks; still a MISS |
| P3 | MISS: librarian/2026-11-04.md:79-81, loop/handoff_how_handoffs_work_2026-11-04.md:6-9, librarian/2026-12-16.laptop.md:16-19 | MISS: loop/handoff_how_handoffs_work_2026-11-04.md:6-9, librarian/2026-11-04.md:79-81, librarian/2026-12-15.laptop.md:185-188 | no (2 of 3 picks the same) |
| P4 | MISS: librarian/2026-12-16.md:2-5, librarian/2026-12-16.laptop.md:181-184, briefs/lighthouse_the_room.md:608-611 | MISS: librarian/2026-12-16.md:2-5, librarian/2026-12-15.laptop.md:48-51, librarian/2026-12-16.laptop.md:181-184 | no (2 of 3 the same) |
| Q1 | pass: 3 named, 3 dropped | **FAIL (3)**: loop/packet_l380_restart_sweep_A_2026-12-15.md:9-12, handback/p-l380-restart-sweep-A_2026-12-15.md:159-162, loop/handoff_lighthouse_2026-12-16-L.md:4-7 | **pass → FAIL** |
| Q2 | FAIL (3) | **pass**: 3 named, 3 dropped ("reader named only 3 label(s) not in the pool") | **FAIL → pass, by drops** |
| Q3 | FAIL (3) | FAIL (3): loop/handoff_lighthouse_2026-12-16-L.md:31, loop/handoff_lighthouse_2026-12-15-D.md:54-56, handback/p-l300-sync-P_2026-12-06.md:13-16 | no |
| Q4 | pass (under 2 content words, no reader) | pass (the same) | no |

Read across both runs:
- No quiet message that reached the reader was answered NONE: 0 of 6 scored, 0 of 2 diagnostic.
- Each quiet "pass" among Q1-Q3 in either run is a drop: D742's Q1 and D743's Q2. Q4 passes because it never reaches the reader.
- With the drops fixed and the reader's answers unchanged, both runs would score quiet 1 of 4.
- inferred: that is the arithmetic on these rows, not a run.

## How it was run, each figure beside its command
It was run as D742 ran it (D742 hand-back, "How it was run").
- **The pin.** `git show 0582e4e8f:consonance/hooks/recall.js > recall-0582e4e8f.js`. Then `git rev-parse 0582e4e8f:…`, `git hash-object` of the copy and `git hash-object` of D742's copy → all three **18c5c242c6c78fdd6b2ae04e32631e5dd2589317**.
- **The messages:** D742's `messages.json`, copied. checked: `cmp` → the same bytes. It stays in scratch, because it holds his words.
- **The cuts:** the same six as D742. Each is a fresh `git worktree add --no-checkout --detach` of the full sha, then `sparse-checkout set --no-cone '/exo_memory/**/*.md'`, then checkout.
  - checked: the `.md` count equals the `git ls-tree` count at each cut → 5457 or 5458, all six equal.
  - checked: the lap's files are absent at every cut, D743's packet, scan_D742 and graph_D743 included → `run.log` line 2, all `[]`.
- **Mode A mtimes:** checked: `run.log` → set 5457 or 5458, unknown 0, on all 8.
- **The script:** `run743.js` is `run742.js` with two edits only: a header line, and D743's three lap files added to the absence check (`mk743.js`; `diff run742.js run743.js` shows those two hunks).
- **The run:** `heavy-run.js --run --priority belownormal … -- node run743.js`, in the background, rc=0.
  - Before it: `--wait-game` → no game of his. `--status` → no hold, both slots free. Timing locks → 0.
  - Exits → 0 on all 8. Stderr → 0 bytes on all 8. Out bytes: 1797, 1436, 1797, 1797, 1797, 0, 1155, 0.
  - Wall ms: 5722, 7455, 4532, 4526, 6126, 5437, 5474, 37.
- **The reader, from the ledger** (`data-A/recall_ledger.jsonl` → `score743.json`): 7 calls, all `ok`, 1,620-4,995 ms, pool 48 each.
  - Tokens: 2 input, and 78-701 output.
  - Cache-read per message equals D742's cache-create to the token: 11610, 10518, 11244, 10907, 11931, 12016 and 10787.
  - Cost **$0.0022 total**, against D742's $0.0177. inferred: the prompt prefixes were still cached from D742's run, so a cold run costs about D742's figure, $0.0022-0.0028 per message.
- **The scorer:** `score743.js` is `score742.js` with only its output names changed. Varied, not repeated: run on D742's own outputs, it gives back D742's table row for row (`score743-check-d742.json`: P1 HIT 2, P2-P4 MISS, Q1 pass, Q2 and Q3 FAIL 3, Q4 pass). So it can go red.
- **The rules:** D742's `rules742.md`, unchanged. scan_D734 :27 ("the last minute's own note") is a scoring rule, not a corpus cut. It changes no row here: no pick on P2-P4 is `librarian/2026-12-18.md`.

## The diagnostic: a second, labelled run, not the score
`mkdiag743.js` builds `recall-diag.js` and `rundiag.js`. They are D742's diagnostic: one added line writes the pool's labels and the reader's raw stdout. The run is on P2, P3, P4 and Q1, under heavy-run at BelowNormal: rc=0, exits 0, stderr 0. `cmpdiag.js` compares the pools.
- **The pool is deterministic. The reader is not.**
  - checked: every one of the four pools is byte-for-byte D742's diagnostic pool (`same-as-D742 true` ×4), at 48 labels.
  - On the scored run, the cache-read tokens equal D742's for all 7 messages. inferred: the same prompts. So every change in the table comes from the reader's answer.
  - Targets in the pool, as in D742: P2 has `third_place/2026-09-15.md:211` at rank 24, outside its :166-185 span. P3 and P4 have none.
- **One drop is now seen with its raw answer.** On P2 the reader named three labels:
  - `[third_place/QUANTIZE_the_room_2026-09-21.md:4]`
  - `[loop/packet_l384_pane_scroll_2026-12-16.md:13]`
  - `[exo_memory/librarian/2026-12-15.laptop.md:185]`
  - The first two have the leading `exo_memory/` cut off. checked: with the hook's own parse (`/(\S+?\.md):(\d+)/`, then a leading `[` stripped), neither is in the pool. With `exo_memory/` put back, both are. 0 of 48 pool labels lack the prefix. The ledger row says named 3, dropped 2, "1 passage(s)".
  - This is not the cause D742 inferred (a backtick, a quote or a list mark). P's item 2, stripping non-path characters, would not catch it. A match that tolerates the missing root prefix (for example, a pool label that ends with `/`+the named label) would.
  - Posted to the board for P at 21:10Z, while P builds.
- **The scored run's Q2 drop (3 of 3) kept no raw answer,** because the hook does not keep one. Its cause is unread. inferred, not checked: the same prefix cut is the likely cause.
- The other three diagnostic answers had every label in the pool and were well formed: P3 3 of 3, P4 3 of 3, Q1 2 of 2. Q1 named labels again here, where the bar asks for NONE or one.

## Corrections, mine
- My first `sparse-checkout set` on my worktree ran under Git Bash's path conversion. `/exo_memory/...` became `C:/Program Files/Git/exo_memory/...`, so the map files were not checked out. Caught by `sparse-checkout list`. I fixed it with `MSYS_NO_PATHCONV=1` before writing anything. The cut worktrees' patterns were checked by file count (5457/5458 = ls-tree), so they are unaffected.
- My first `cmpdiag.js` pass matched labels in the raw JSON stdout and flagged prefix-less labels as "not in pool". That was right in substance, but it read the wrong field. Redone on the parsed `.result` (above).

## Left out, and why
- No retune and no constant changed. I opened no target file. The exam is sealed.
- I did not run Q2 or Q3 under the diagnostic. D742's diagnostic set was P2, P3, P4 and Q1, and the packet says "as in D742". So Q2's drop cause stays unread.

## Peak context
`node C:/consonance-scratch/c-d738-floor-ev/peak-since.js ~/.claude/projects/C--Consonance-instances-sibling-07b8a48f/a2122153-a37e-41a6-a86f-534267ec0565.jsonl 2026-12-19T21:07:00Z` → requests 21 | first 33,734 | **peak 75,114 tokens**. This node only, read before this file was written.

## Left on disk
- `C:/consonance-scratch/e-d743-recall-rerun-ev/` holds the pinned hook, `messages.json` (his words, scratch only), `home-*`, `data-A/` and `data-D/` (the ledgers), `out-A/` and `out-D/` (room text), `diag/` (pools and raw answers), and the scripts.
- **The six cut worktrees are kept** at `…-ev/wt-<sha9>` for recall-control, the next node, which is mine and uses the same cuts. Each is clean and detached. Remove them after recall-control: `git status --porcelain` empty, then `git worktree remove`, no `--force`.
- In the repo, under `_evidence/`: `run743.js`, `mk743.js`, `score743.js`, `mkdiag743.js`, `cmpdiag.js`, `score743.json`, `score743-check-d742.json`, `run.log` and `rundiag.log`. checked: a grep for his messages' words over them → 0 files.
- Nothing is running. No carry is written yet: recall-control is my last node.

BASE: C:/consonance-scratch/e-d743-recall-rerun abaafb73d
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d743_pass9_2026-12-19.md · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d742-recall-control-E_2026-12-19.md · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_recall_lighthouse_2026-12-18-D.md :15-40 · C:/consonance-scratch/e-d742-recall-control/run742.js, score742.js, rundiag.js, mkdiag.js, mk.js, rules742.md, run.log · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d734-replay-E_2026-12-18.md :37-38 · C:/consonance-scratch/e-d743-recall-rerun-ev/recall-0582e4e8f.js :20-30, :77-81, :195, :213-268 · C:/consonance-scratch/e-d743-recall-rerun-ev/run.log, rundiag.log, diag/*.json, data-A/recall_ledger.jsonl, data-D/recall_ledger.jsonl
NEXT: E recall-control when recall (P) has handed on; score it against D742 and this run, and read Q2-type drops with the raw answer P's row now keeps
