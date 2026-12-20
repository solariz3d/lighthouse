# Hand-back: D745 encoder-probe (pane E, 2026-12-19)

VERDICT: GREEN
REACH: 0/3
MODEL: 146540971 e7f6af7a9457d4fdd3af220c68e9a37325aad7c2d306bbc855fe0d019c326509
RUNTIME: npm ci on the 09-15 lockfile resolved @huggingface/transformers 4.2.0 and onnxruntime-node 1.24.3, the same as 09-15
COLD: median 842 ms max 930 ms

**gte does not reach the sources from his words.**
- On the sealed exam, no positive puts its target span in the top 3, P1 included (P1 is the one the lexical passes found).
- No target span is in the raw top 50 either. The best target ranks are 179 to 2,003 of about 211,000 passages, at cosines 0.47 to 0.53.
- The frozen 0.55 does not mark silence. 16 of 17 quiet messages have a passage at or above 0.55: 0 of 3 Q messages are silent, and 1 of 14 go-aheads is.
- **Falsifier 1 is cleared:** a cold node process loads gte and embeds a 48-character message in under 1 s.
- **Falsifier 2 fired.** The map's line for this case: "If the target files are not in the top k, no retriever finds them from his words, and recall stops."

Packet: `exo_memory/loop/packet_d745_encoder_probe_2026-12-19.md`, node encoder-probe. Tier: check it, a read and a run in scratch. No model calls.

## 1. Fetch and hash
- checked: `curl` of `onnx/model_quantized.onnx` from the hub's main, then `wc -c` and `sha256sum` → 146,540,971 B and e7f6af7a…6509, equal to the frozen file. So the hash stop did not fire.
- checked: `tokenizer.json` 711,661 B cb374d6b…, and `tokenizer_config.json` 1,383 B 1ca2f5ed…. Both equal README :34-35.
- **`config.json` from main is no longer the 09-15 file.**
  - The hub commit 892d11dc7320 (2026-11-21, "feat(transformers): Add native Transformers config (#17)") rewrote it. It is now 632 B, sha256 34a360ba…, with `model_type` "gte" and `transformers_version` 5.23.0.
  - checked: `curl …/api/models/Alibaba-NLP/gte-base-en-v1.5/commits/main` → that commit heads the list. The one before it is a829fd0e060b (2024-11-15).
  - I set main's copy aside at `logs/config.hub-main-892d11dc.json`, and fetched `config.json` at revision a829fd0e… → 1,348 B, sha256 238854682d42…, equal to README :36, with `model_type` "new".
  - Every run here uses the 09-15 file. checked: each run's stderr → `Unknown model class "new", attempting to construct from base class.`, the same fallback as 09-15 (c0 :94).
  - **For A and C:** the loader hash-checks only the onnx. A fresh fetch from main would now bring a different config. What 4.2.0 does with "gte" was not tested.
- checked: `grep '"version"'` in `node_modules/@huggingface/transformers` and `node_modules/onnxruntime-node` → 4.2.0 and 1.24.3. `npm ci` ran on a byte copy of `dev/diversity/score-deps/package-lock.json` (sha256 67f26ac5…).
- Network: every run ran under a byte copy of `dev/diversity/block-net.cjs` (sha256 03fcb5b1…cd5f, equal to README :17). Every run's stderr → `NETWORK_ATTEMPTS=0 []`: the 5 cold runs, the throughput probe, both build launches and both scoring runs.

## 2. Cold load (falsifier 1)
`cold.mjs`, one fresh `node --require ./block-net.cjs cold.mjs` per run. Each run imports transformers, hash-checks the onnx, and loads the tokenizer and the model (q8). It then embeds one 48-character message of mine, then a second (warm), and exits. Wall time is from bash `date +%s%N` around each process.

| run | wall ms | import | hash | tokenizer | model | first embed | warm embed |
|---|---|---|---|---|---|---|---|
| 1 | 881 | 101 | 189 | 32 | 296 | 7 | 4.3 |
| 2 | 930 | 95 | 215 | 35 | 308 | 13 | 5.6 |
| 3 | 831 | 88 | 182 | 31 | 270 | 8 | 4.3 |
| 4 | 841 | 91 | 187 | 31 | 276 | 8 | 4.6 |
| 5 | 842 | 98 | 185 | 32 | 271 | 8 | 4.5 |

- checked: `logs/cold.txt` → wall median 842 ms, max 930 ms. A warm embed takes about 4.5 ms.
- The sha256 of the 147 MB file is about 190 ms of each run. A host that checks it once at start saves that on every message.
- checked: `tasklist` → no acs.exe during the cold runs, and none at the end. consonance.exe (the room's app) was running. `heavy-run.js --wait-game` → no game of his.
- inferred: the OS file cache held the model, which had just been written. A first load after a reboot reads 147 MB from disk and was not measured.
- Each vector has dim 768 and norm 1.000000.

## 3. The index
- **The passage rule** was written before the build: `ev/PASSAGE_RULE.md`, sha256 97a46a5e…, written 22:45:16. The build's first launch started at 22:45:56.
  - The unit is the hook's own 4-line window (`POOL_WINDOW = 4`, recall.js at 1bf782164), aligned at line 1 and not overlapping: lines 1, 5, 9, …. Each window is labelled `path:start`, in the hook's label form, and trimmed. A blank window is not a passage.
  - Why: the scorer reads a label as 4 lines (B's window), so the label is exactly the text that was embedded. Every line sits in exactly one passage, so every target span overlaps at least one passage.
  - Stride 1 would be 814,771 windows, about 4 times the cost.
  - The rule for texts over 8,192 tokens is truncation at 8,192. It applied to none: the longest passage is 4,328 tokens, the median 96 and the 99th percentile 551.
- **The trees.**
  - P and Q: each message at its D734 cut (run744.js `CUT`).
  - Each go-ahead G: the parent of the first commit in which its quote appears anywhere under exo_memory (`ev/gcuts.cjs`, `git log -S`, oldest first, up to b9c2f607d). That is the room before any quote of him entered it. `ev/gcuts.json` holds ids and shas only.
  - For 2 of the 14 (G04 and G08), the first such commit is not the source note's. The phrase is short and was already in the room in another file, so their cut is earlier than it needs to be. That gives them a smaller room.
  - The walk reads every .md under exo_memory, as the hook's walk of dirname(room_path) does, from git (`ls-tree`, `cat-file --batch`) with no checkout. It covers 19 trees and 200,967 distinct window texts, each embedded once and shared.
- **Every target's file is in the index:** yes for P1, P2, P3 and P4. checked: `score.mjs`, `file_in_index`, an `any passage satisfies FILE[id]` test → true on all four. I did not open, print or search for any target file.
- **The build.**
  - Run with `heavy-run.js --run --priority belownormal`, capped to 8 of 16 logical CPUs.
  - Embedding took 4,303,815 ms (72 min) for 200,967 passages and 23,723,545 tokens.
  - The walk and tokenising took about 17 s. inferred: from file times, the first launch's log was created at 22:45:56.8 and texts.json was written at 22:46:13.7.
  - `idx/vec.f32` is 617,370,624 B (200,967 × 768 × 4). The `idx/` folder is 660 MB, `node_modules` 381 MB and `models` 141 MB.
  - checked: `idx/build.json`.
- **The label-to-text check:** 200 random labels at cut 0a3cb3319 were read back with `git show <cut>:<path>` and lines s..s+3, trimmed. checked: `node check-windows.cjs` → 200 of 200 equal the indexed text.
- About 211,300 passages per exam cut (5,457-5,458 files). The go-ahead cuts hold 31,392-212,318 passages.

## 4. Reach (falsifier 2)
The TARGET and FILE rules are D734's (`e-d734/replay/score.js` :9-22, read as lanes.js reads them, as code, never printed). A label is read as lines s..s+3 (B's window), with nothing else changed. The top 3 is the best passage per file, three files, shown when the cosine is at or above 0.55: k = 3 and 0.55, as frozen. The score is the cosine alone.

| msg | top-3 cosines | target in shown top 3 | best target span rank (raw / one per file) | its cosine | target file's rank, one per file | target file in index |
|---|---|---|---|---|---|---|
| P1 | 0.725, 0.671, 0.662 | no | 2,003 / 1,058 | 0.482 | 341 (0.511) | yes |
| P2 | 0.660, 0.656, 0.647 | no | 492 / 302 | 0.514 | 295 (0.514) | yes |
| P3 | 0.657, 0.647, 0.638 | no | 466 / 275 | 0.527 | 275 (0.527) | yes |
| P4 | 0.588, 0.585, 0.551 | no | 179 / 125 | 0.470 | 125 (0.470) | yes |

- checked: `heavy-run.js --run --priority belownormal -- node --require ./block-net.cjs score.mjs --plant > ev/result-745.json` → `REACH: 0/3` over P2-P4. P1 also misses.
- No target span is in the raw top 50 for any message. Every target cosine is under 0.55, so a target ranked first would still not be shown.
- The target's file is in about the top 2-6% of files (rank 125-341 of 5,458), which is not the top 3.
- **The scorer can go red and green (varied, not repeated).** The plant runs in the same run, on the same index:
  - Each target passage's own vector used as the query → hit on 4 of 4.
  - A same-file passage at least 8 lines away and outside the span → hit on 0 of 3 (P4 has no such passage).
  - A passage from another file → hit on 0 of 4.
- **Reproduced:** a second scoring run gives byte-identical rows. checked: `JSON.stringify(rows)` of run 1 (`ev/result-745-run1.json`) against run 2 → true.

## 5. Quiet
The go-aheads are scout-none's set: `goaheads.json`, sha256 fc4d61990a727d9fc22ad5c2e65cfa23beb780f2b4541f990ca3cdd2c9ce5471. The messages are in `messages.json`, sha256 228c03e7202c7836…. Both are read in place from `e-d744-scout-none-ev/`.

| msg | top cosine | passages ≥ 0.55 | | msg | top cosine | passages ≥ 0.55 |
|---|---|---|---|---|---|---|
| Q1 | 0.658 | 145 | | G07 | 0.739 | 113 |
| Q2 | 0.752 | 57 | | G08 | 0.561 | 3 |
| Q3 | 0.670 | 150 | | G09 | 0.655 | 88 |
| G01 | 0.587 | 1 | | G10 | 0.715 | 256 |
| G02 | 0.573 | 2 | | G11 | 0.698 | 894 |
| G03 | 0.564 | 1 | | G12 | 0.576 | 3 |
| G04 | **0.529** | **0** | | G13 | 0.614 | 12 |
| G05 | 0.689 | 74 | | G14 | 0.738 | 173 |
| G06 | 0.662 | 133 | | | | |

- **Silence rate at 0.55: Q 0 of 3, G 1 of 14.**
- The quiet messages' top cosines (0.529-0.752) span the positives' (0.588-0.725). Every positive's own target sits below 0.55.
- At 0.55 and k = 3, gte shows three passages for every quiet message in the exam and for 10 of the 14 go-aheads.
- As ruled, I read no new threshold off this. The cosines are all printed above.

## Corrections, mine
- **I typed a full hub revision id from memory.** The commits API printed 12 characters (a829fd0e060b), and I wrote the full 40 into the URL rather than take it from the API's own `id` field. The file it brought hashes to README's 238854682d42…, so the content is checked. The habit is still the one my memory names, "shas from git only".
- **The build's first launch failed on my bug.** `Math.max(...ntok)` over 200,967 values overflowed the stack, after texts.json was written and before any embedding. I fixed it to the sorted array's last value and relaunched; the build resumed from texts.json. The failure log is set aside as `logs/build-1-stackfail.log`.
- **A planning probe embedded room text before the rule was written down.**
  - `thru.mjs` embedded 3,000 stride-4 windows of cut 0a3cb3319 at 22:44 to time the throughput. PASSAGE_RULE.md was written at 22:45:16.
  - The probe scored nothing and touched no message. Its unit is the one the rule then named. Its figures (41.7 windows/s and 4,872 tokens/s on 16 CPUs) only sized the build.
- **The plant's near miss was loosened after the first run.**
  - The 400-line far passage I first wrote was not available on any of the four, so that run's plant could not come out red.
  - I changed it to 8 lines and added an other-file passage. That was after seeing run 1, REACH included. It changes the control only: the scored rows are byte-identical across the two runs.

## What this says, and what it does not
- **It says** that under the hook's own 4-line passage, with frozen k = 3 and 0.55, gte reaches 0 of 4 sources from his words, and the target is not in the top 50.
  - At 0.55 it is silent on 1 of 17 quiet messages. Its cosines do not separate reaching from quiet on this exam.
  - A cold process costs under 1 s, so per-message cost is not what stops it.
- **It does not say** whether a longer passage unit (a heading section, a 20-line window) would reach the targets.
  - A 4-line window is short for this encoder, which was chosen on 09-15 for long context.
  - The unit was fixed before the embed. Trying another unit on this exam now would be tuning on a seen exam. A different unit needs a fresh split, and the packet rules that out of this lap.
- It does not say what 4.2.0 does with main's November config. It also does not give a cold figure from a cold disk.

## Left out, and on disk
- **Scratch, `C:/consonance-scratch/e-d745-gte/`:**
  - Code: `enc.mjs`, `cold.mjs`, `thru.mjs`, `build.mjs`, `score.mjs`, `check-windows.cjs`, `ev/tree.cjs`, `ev/gcuts.cjs`.
  - Install: `package.json` and `package-lock.json`, `node_modules/`, `block-net.cjs`, and `models/` (all four files).
  - Index: `idx/` (texts.json, ntok.json, vec.f32, build.json).
  - Evidence: `ev/` (PASSAGE_RULE.md, gcuts.json, result-745.json, result-745-run1.json).
  - Logs: `logs/` (cold, fetch, npm-ci, gcuts, build, score; main's config set aside).
  - `idx/texts.json` holds room text, his quoted words among it, so it stays in scratch. The result JSON holds numbers, ids and cut shas only.
- **sha256 prefixes:**

  | file | sha256 prefix |
  |---|---|
  | `ev/result-745.json` | e9c24aa1e02b78e0 |
  | `ev/gcuts.json` | d45b26b174b6a909 |
  | `score.mjs` | 26c99a8068910188 |
  | `build.mjs` | cfd4e2a80a308e2c |
  | `enc.mjs` | bc17f0f246e06861 |
  | `cold.mjs` | 27bb8bca10f087af |
- **For C:** recompute on `C:/consonance-scratch/e-d745-gte` with `node --require ./block-net.cjs cold.mjs` from that folder.
- My worktree: `C:/consonance-scratch/e-d745-encoder-probe`, branch `d745-encoder-probe-E`, sparse. It holds this hand-back, its carry and my map line.
- Nothing is left running. Both heavy-run slots were held by other seats (P's cargo and O's mutants) when I scored; my runs queued and finished.
- The scratch install and the index stay in place for C's review and A's design read. Removing them is for the keeper's word on worktree and scratch cleanup.

Peak context: 124,607 tokens. checked: `node C:/consonance-scratch/c-d738-floor-ev/peak.js` over this session's transcript (`a2122153-a37e-41a6-a86f-534267ec0565.jsonl`) → requests 54, peak context 124607. The transcript also holds D744's two nodes, so this is the maximum over all three.

BASE: C:/consonance-scratch/e-d745-encoder-probe b9c2f607da0a5d865264b9e94d83a22dce6d5570
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d745_encoder_probe_2026-12-19.md; exo_memory/loop/map_recall_encoder_2026-12-19-D.md; exo_memory/loop/packet_diversity_c0_2026-09-15.md :76-100; exo_memory/loop/diversity_c1/README.md :1-60; exo_memory/loop/diversity_c1/score-c1-run2.mjs :1-40; dev/diversity/block-net.cjs; dev/diversity/score-deps/package.json, package-lock.json (onnxruntime-node row); exo_memory/loop/relevance_retriever_registration_2026-08-30.md :120-140; exo_memory/loop/anchor_similarity_registration_DRAFT_2026-09-15.md :78-82, :160-170; exo_memory/handback/p-d744-lane-reach-E_2026-12-19.md; exo_memory/handback/p-d744-scout-none-E_2026-12-19.md; exo_memory/handback/p-d744-cut-prefix-review-B_2026-12-19.md :36-58; exo_memory/map/README.md :29-56; C:/consonance-scratch/e-d744-lane-reach-ev/{lanes.js, lanes744.js, recall-1bf782164.js :1-100 (grep), :134-240, :359-365, run744.js :18-80 (grep)}; heavy-run.js --status, --wait-game, :182, :803-841, :911-921; hub commits API; C:/consonance-scratch/e-d745-gte/{logs, idx/build.json, ev/result-745.json}
NEXT: Harmonia land D745 when probe-review and host-design are handed on
