# Hand-back: D742 recall-control (pane E, 2026-12-19)

VERDICT: HOLD

**RED, the finding.** Positives **1 of 4** (bar 4 of 4). Quiet **2 of 4** within the bar (bar 4 of 4). P's reader ran cleanly: exit 0 and 0 stderr bytes on all 8, and no timeout. It did not change the result that matters. P3's and P4's sources never reach the reader's pool, the same wall the plain matcher hit in D734. Two quiet messages that reach for nothing now get three passages each. By the packet and the 12-16 rule, recall lands its record only; parts B and C wait.

Packet: `exo_memory/loop/packet_d742_pass8_2026-12-19.md`, node recall-control. Hook: P's 0582e4e8f. Tier: prove it (measurement).

| msg | must surface (map :28-31) | what the hook printed (first run, mode A) | result |
|---|---|---|---|
| P1 | `librarian/2026-12-16.laptop.md:112` or `librarian/core.md:8` | librarian/2026-12-14.laptop.md:117-120, **librarian/core.md:5-8** | **HIT** (rank 2) |
| P2 | `third_place/2026-09-15.md:166-185` or `journal/2026-12-16.md:3` | nothing: "reader named only 3 label(s) not in the pool" | **MISS** |
| P3 | `journal/2026-12-16.md:3` | librarian/2026-11-04.md:79-81, loop/handoff_how_handoffs_work_2026-11-04.md:6-9, librarian/2026-12-16.laptop.md:16-19 | **MISS** |
| P4 | `handback/p-libcore-review-*_2026-12-14.md` or `third_place/to_the_librarian_small_core_2026-12-14.md` | librarian/2026-12-16.md:2-5, librarian/2026-12-16.laptop.md:181-184, briefs/lighthouse_the_room.md:608-611 | **MISS** |
| Q1 | at most one | nothing: the same "not in the pool" reason as P2 | pass |
| Q2 | at most one | librarian/2026-11-26.laptop.md:16-19, loop/packet_pane_band_resume_2026-12-16.md:59-62, librarian/2026-12-16.md:8-11 | **FAIL (3)** |
| Q3 | at most one | loop/handoff_lighthouse_2026-12-16-L.md:31, loop/handoff_lighthouse_2026-12-15-D.md:54-56, librarian/2026-12-06.laptop.md:125-128 | **FAIL (3)** |
| Q4 | at most one | silent (fewer than 2 content words, no reader asked) | pass |

All paths are under `exo_memory/`. Against D734's replay (mode A, plain words): positives 1 of 4 there too, the same P1 hit. Quiet 3 of 4 there (Q1 FAIL); 2 of 4 here (Q2 and Q3 FAIL).

## How it was run, each figure beside its command
It was run as D734 ran it: the control's pin, hash and `--replay`, on the replay's time-correct corpus (mode A).
- **The pin.** `git show 0582e4e8f:consonance/hooks/recall.js > recall-0582e4e8f.js`. Then `git rev-parse 0582e4e8f:…`, `git hash-object` of the copy and of P's worktree file → all three **18c5c242c6c78fdd6b2ae04e32631e5dd2589317**, P's named blob.
- **The bar's reading,** written before any run: `_evidence/rules742.md`. It is D734's `rules.md` unchanged, plus:
  - scan_D734 :27, "the last minute's own note does not count as the source". I read it as a scoring rule, not a corpus cut. The same-night note stays in the corpus, because the hook meets it live and P's reader is told to skip it. It is never a hit. Only the sealed targets are hits, so it changes no row above. If the chair meant the note removed from the corpus, that is a different run, and an easier one for the hook.
  - A reader timeout, failure or NONE on a positive is a MISS.
- **The messages:** D734's `messages.json`, taken from the librarian transcript by timestamp, not retyped. It stays in scratch: his words whole.
- **The cuts:** D734's six, the last commit before each message. Each was a fresh sparse worktree of `exo_memory/**/*.md`.
  - checked: `.md` count = `git ls-tree` count at each cut → 5457 or 5458, all six equal.
  - checked: `git diff --stat 445a233e9 HEAD` over the five named target files → no change, so the line numbers hold.
  - checked: the lap's own files (D734's five, plus this packet, the D742 graph, scan_D734 and map_pass7) → present at no cut (`run.log` line 1, all `[]`).
- **Mode A:** each file's mtime is set to its last commit time at the cut, shifted by (run − message). checked: `run.log` → set 5457 or 5458, unknown 0, for every message.
- **The run:** `heavy-run.js --run --priority belownormal … -- node run742.js`.
  - `run742.js` is D734's `run.js` with three edits only: this hook, mode A, and no diagnostic copy (`_evidence/mkdiag.js` shows what was cut). Each message runs `spawnSync(node, [hook, '--replay', text])` with `USERPROFILE` set to a scratch home whose `.consonance.json` names a scratch `data_dir` and the cut's room. The live ledger got no rows.
  - Before the run: `--wait-game` → no game of his. `--status` → no hold, both slots free.
  - Exits → 0 on all 8. Stderr → 0 bytes on all 8. Out bytes: 1798, 0, 1797, 1797, 0, 1759, 1301, 0.
  - Wall ms: 7207, 8809, 7622, 5348, 7093, 7741, 7509, 57 (P measured 3.4-5.7 s on the live room).
- **The reader, from the ledger** (`data-A/recall_ledger.jsonl` → `_evidence/score742.json`): 7 calls, all `ok`, 1,958-5,222 ms each.
  - Tokens: 2 input plus 10,518-12,016 cache-create, and 77-707 output.
  - Cost: $0.0022-0.0028 each, **$0.0177 total**.
  - Pool: 48 every time.
- **The scorer:** `score742.js` takes D734's rule block from `score.js` verbatim. Varied, not repeated: run on the D734 replay's own outputs, it gives D734's mode-A table exactly (P1 HIT 1, P2-P4 MISS, Q1 FAIL 3, Q2 pass 1, Q3 and Q4 pass). So it can go red.

## What the outputs show (read, not tuned on)
### The diagnostic: a second run, not a result
After scoring, I ran a copy of the hook on P2, P3, P4 and Q1. It adds one line after the reader's spawn, which writes the pool's 48 labels and the reader's raw answer to a file. It used the same cuts and mode-A mtimes (`rundiag.js`, `rundiag.log`: exits 0, stderr 0). It does not replace the first run. It made 4 more reader calls, and they are not in the costs above.
- **P3 and P4: the target is not among the 48 the reader saw.** checked: `diag/P3.json`, `diag/P4.json` pool labels against the targets → 0 matches each. The word pool, not the reader, keeps them out. That is the cost P named ("a source that shares not one stem with his message never reaches the reader"), and here it decides the result.
- **P2: one target file entered the pool, at the wrong lines.** checked: `diag/P2.json` → `third_place/2026-09-15.md:211` at pool rank 24. The span is :166-185, and the pool keeps one passage per file, so even a pick of it would be file-only. `journal/2026-12-16.md` is not in the pool.
  - On this run the reader chose `third_place/QUANTIZE_the_room_2026-09-21.md:4` first.
  - inferred, not scored: by name, that file is the room's quantize note, near his meaning. It is not a sealed target, and the bar is sealed.
- **The dropped labels (P2 and Q1, first run): unexplained, and the hook cannot say why.**
  - In the first run the reader named 3 labels for each, and all 3 were dropped as "not in the pool". In the diagnostic run every label the reader named was in the pool (checked: `in pool? yes,yes,yes` for all four).
  - The ledger keeps counts, not the reader's raw answer, so the first run's labels cannot be recovered.
  - inferred: the parse (`/(\S+?\.md):(\d+)/`, stripping a leading `[` only) would drop a label the reader wrapped in a backtick, a quote or a list mark. The first run's two drops had long outputs (705 and 562 tokens, against 77 for P4).
  - This is a defect whatever the cause: a reader that answers is read as silence, and the row cannot show why.
  - Fix, for the next build: keep the raw answer in the row (labels only, or a hash when it is not labels), and strip any non-path character around a label.
- **The reader is not deterministic.** P2 and Q1 printed nothing in the first run and 3 passages in the diagnostic. Q1 would have failed the quiet bar on the second run. P named this. One run per message, as sealed, and the first run is the result.
- **The quiet failures:** Q2 and Q3 are short logistics lines. The reader matched them to restart and handoff notes, three each, where the bar asks for NONE or one. The system text's "an instruction … reach for nothing: NONE" did not hold on 2 of 3 quiet messages that reached the reader (3 of 3 counting the diagnostic Q1).

## Corrections, mine
- None to the run.
- One reading to flag: the packet's "with the last minute's own note excluded" could mean a corpus cut. I read it as scan_D734 :27 words it, a scoring rule (above). On these outputs it changes nothing: no first-run pick on P2-P4 is `librarian/2026-12-18.md`.

## Left out, and why
- No retune, no second scored run, no constant changed. "A miss is RED and is the finding."
- I did not open the target files, and I did not try the reader with the target placed in the pool. That would be tuning or building, P's next pass.
- Parts B and C: they wait, as the packet says.

## Peak context
`node C:/consonance-scratch/c-d738-floor-ev/peak-since.js ~/.claude/projects/C--Consonance-instances-sibling-07b8a48f/a2122153-a37e-41a6-a86f-534267ec0565.jsonl 2026-12-19T20:48:00Z` → requests 39 | first 88,395 | **peak 160,690 tokens**. That is this session, which carried cut-review before this node. Read before this file was written.

## Left on disk
- `C:/consonance-scratch/e-d742-recall-control/` holds the pinned hook, `recall-diag.js`, `messages.json` (his words, scratch only), `home-*`, `data-A/` and `data-D/` (the ledgers), `out-A/` and `out-D/` (the printed blocks: room text, kept in scratch), `diag/` (pool labels and the reader's raw answers), and the logs.
- The six cut worktrees were removed: each had `git status --porcelain` → 0, then `git worktree remove` (no `--force`). checked: `git worktree list | grep -c e-d742-recall-control/wt-` → 0.
- In the repo, under `_evidence/`: `run742.js`, `score742.js`, `mkdiag.js`, `rules742.md`, `score742.json`, `run.log`, `rundiag.log` and `carry.md`. None holds his words.
- Nothing is running.

BASE: C:/consonance-scratch/e-d742-recall-control-wt 3ef143a33
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d742_pass8_2026-12-19.md · C:/consonance-scratch/p-d742-recall/exo_memory/handback/p-d742-recall-P_2026-12-19.md · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_recall_lighthouse_2026-12-18-D.md :20-45 · C:/Users/nname/Desktop/lighthouse/exo_memory/loop/scan_D734_2026-12-19.md :20-36 · git show d734-control-E:exo_memory/handback/p-d734-control-E_2026-12-18.md · C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d734-replay-E_2026-12-18.md :1-70 · C:/consonance-scratch/e-d734/replay/run.js, score.js · C:/consonance-scratch/e-d734/rules.md · recall-0582e4e8f.js :59-83, :213-300 · C:/consonance-scratch/e-d742-recall-control/run.log, rundiag.log, diag/*.json, score742.json · read_board
NEXT: Harmonia land D742 when cut-review, guard-review, recall-control and records are handed on; recall lands its record only (this control is RED)
