# Hand-back: D745 probe-review (pane C, 2026-12-20)

VERDICT: GREEN
REACH holds: 0/3 on a second embed path, varied from E's. E's line 4 stands.
COLD holds: my one cold process 899 ms, inside E's 831-930 ms (E's line 7: median 842, max 930).

**E's run is the frozen encoder, run as the packet asks, and its headline lines are right.**
- Every packet check passed: the hash, the lockfile, network 0, the text policy, the rule written first, the scorer as D744's, k = 3 and 0.55, and every target file in the index.
- **One finding E did not have.** E's index vectors depend on what each text was batched with. The stored rows sit at cosine 0.944-0.973 to the same text embedded alone.
  - This does not move REACH: on the unbatched path every target is under 0.55 (0.43-0.51).
  - It does mean E's ranks, quiet cosines and silence rate are figures of that batching, not of gte on one text.

Packet: `exo_memory/loop/packet_d745_encoder_probe_2026-12-19.md`, node probe-review. Tier: check it, a read and a run in scratch. No model calls.

## 1. Each packet check, against E's install
| check | how (varied from E's own) | result |
|---|---|---|
| hash, summed myself | `sha256sum` and `certutil -hashfile … SHA256` on E's `models/…/onnx/model_quantized.onnx` | both e7f6af7a…6509; `find -printf %s` → 146,540,971 B; equal to the packet and README :32 |
| the other three model files | `sha256sum` | config 23885468…, tokenizer cb374d6b…, tokenizer_config 1ca2f5ed…: all equal README :33-35. So E's local config is the 09-15 file, not main's November one. |
| package version, lockfile | node read of `package-lock.json` `packages[...]`, and each installed `package.json` | transformers 4.2.0, onnxruntime-node 1.24.3, onnxruntime-common 1.24.3, both in the lock and installed; E's lock sha256 67f26ac5… = `dev/diversity/score-deps/package-lock.json` |
| network attempts 0 | `grep -c "NETWORK_ATTEMPTS=0 \[\]" logs/*`; `grep -L` over `*.err` | 10 lines, one per run log: cold ×5, thru, build ×2, score ×2. No `.err` without one, and no line other than `=0 []`. E's `block-net.cjs` = `dev/diversity/block-net.cjs` (03fcb5b1…). My own 4 runs: `=0 []` each. |
| text policy | read `enc.mjs` :13-26 | no prefix (texts passed raw), CLS (`data[i*L*d + k]`, position 0), L2. My single-text check (§2) matches the 09-15 code path to 1.000000. |
| passage rule before the embed | `stat` birth times | `ev/PASSAGE_RULE.md` 22:45:16.10. First build launch log 22:45:56.79, `idx/texts.json` 22:46:13.75. `build.mjs` :20 builds what the rule says: stride 4, aligned at 1, joined with `\n`, trimmed, blank skipped. E's own disclosed exception: `thru.mjs` embedded at 22:43-22:44 and scored nothing. |
| scorer unchanged from D744 | `score.mjs` :9-11 against `e-d744-lane-reach-ev/lanes744.js` :5-7, and CUT against `run744.js` :18 | same `score.js` slice (`.slice(8, 22)`, `new Function`), same label regex. `e` is +3 where lanes744 has +2: that is B's 4-line window, as the packet orders. CUT is equal for P1-P4 and Q1-Q3; Q4 is out, as the packet names Q1-Q3. `e-d734/replay/score.js` mtime 2026-12-18 23:40, before D744. |
| k = 3, 0.55 | `score.mjs` :12; `result-745.json` `k`, `threshold` | 3 and 0.55. `top3 = perFile.slice(0, K)`, shown when `>= THR` |
| every target file in the index | E: `result-745.json` `file_in_index`, `missing_windows`. Me: `git ls-tree -r --name-only -z` plus `git show` per file, no use of E's `tree.cjs` | E: true ×4, missing 0. Mine: target files 2/2/1/6 found at each cut. Target windows 2/7/1/75, equal to E's `target_passages`. .md files at cut 5,457/5,458, equal to E's §3. |
| E's figures as printed | node read of `result-745.json` | REACH 0/3. Silent Q 0/3, G 1/14. Target ranks and cosines equal E's table §4. Rows byte-equal to run 1 (true). Plant: hit 4/4, far 0/3 (P4 none available), other file 0/4. |
| file hashes in E's table | `sha256sum` | result e9c24aa1…, score.mjs 26c99a80…, build.mjs cfd4e2a8…, enc.mjs bc17f0f2…, cold.mjs 27bb8bca…, gcuts.json d45b26b1…, PASSAGE_RULE 97a46a5e…: all equal E's §"Left out". Message sets: goaheads fc4d6199… (= E's §5), messages 228c03e7…. |

## 2. Recomputed runs
- **Cold load, one process.** checked: `node --require ./block-net.cjs cold.mjs` from E's folder, wall time from `date +%s%N` → **899 ms**.
  - In-process breakdown: import 68, hash 200, tokenizer 31, model 311, first embed 9, warm 6.
  - The run started at 00:07, after `heavy-run --wait-game` cleared. His T-180 Track Builder was open from 23:49 and closed after a 5 min wait.
  - Both heavy-run slots were held at the time (P's cargo mutants, O's gate mutants), so the machine was loaded. No acs.exe was running.
  - Evidence: `cold-C.txt`, `cold-C.json`.
- **Reach on a second path (`indep.mjs`).** I re-embedded every window of every target file with the 09-15 code path (`score-c1-run2.mjs` :36-55): one sequence per call, [CLS]+ids+[SEP], CLS, L2 in Float64. Files came from my own `ls-tree -z`/`git show`, and the rules were D734's slice with B's +3. Run under `heavy-run.js --run --priority belownormal`.

  | msg | best target cosine, mine | E's | best in target files, mine | ≥ 0.55 |
  |---|---|---|---|---|
  | P1 | 0.4814 | 0.482 | 0.4901 | no |
  | P2 | 0.5093 | 0.5135 | 0.5135 | no |
  | P3 | 0.4736 | 0.5265 | 0.4736 | no |
  | P4 | 0.4311 | 0.4695 | 0.4311 | no |

  A target is shown only at ≥ 0.55. No target window reaches that on either path, so **REACH 0/3 does not depend on the rest of the index or on E's ranking.** That check could have come out the other way: a single target window at 0.55 would have made it a candidate.

## 3. The finding: E's vectors depend on their batch
- checked: the same 12 index rows embedded by my path → cosine to E's stored row 0.944378-0.972538 (`indep.json`). An encoder run twice on one text should give about 1.0.
- checked: `same.mjs`, E's own `enc.mjs` `embed([text])` alone against my path → 1.000000 on all 12. Against the stored row → 0.944-0.973. So E's text policy is exactly the 09-15 one, and only the batch differs.
- checked: `batch.mjs`, on my own sentence, never room text, through E's `enc.mjs` unchanged:
  - alone vs alone → 1
  - with itself as batchmate → 1
  - with a longer neighbour → 0.98649
  - with a shorter neighbour → 0.988624

  The shorter neighbour pads only the neighbour, not the text, so padding of the text itself is not the cause.
- inferred, not opened: the q8 file quantizes activations dynamically, with one scale per tensor, so each text's vector moves with its batchmates. I did not open the onnx graph to confirm the operator.
- **What this touches.**
  - `build.mjs` :35 batches up to 64 texts. `score.mjs` :48 embeds all 21 messages in one call.
  - So every cosine in E's §4 and §5 carries batch noise of a few hundredths: P3's target is 0.5265 in E's table and 0.4736 alone.
  - The verdict lines do not move: REACH (§2) and COLD (one text, alone).
  - Not robust: the target ranks (179-2,003) and **the silence rate (Q 0/3, G 1/14)**. G04's 0.529 and four go-aheads within 0.03 above 0.55 (G03 0.564, G08 0.561, G02 0.573, G12 0.576) could change sides when embedded alone.
  - I did not re-derive the silence rate. That needs the whole index re-embedded one text at a time, a 72+ min build, and the packet asks for one cold run. The ruling stands either way: no threshold is read off this exam.
- **For A and for any later build:** embed one text per call, or a host's scores will depend on which messages or passages shared a call. A resident host that batches concurrent messages would give different scores for the same message.

## 4. Smaller notes
- 17 of the 200,967 indexed windows hold a `\r`. checked: node count over `idx/texts.json`. A few blobs were committed with CRLF.
  - The hook reads files from disk, so for those files its window text could differ from git's.
  - Far too few to move REACH. Whether any target window is among them was not checked, so as not to open target text.
- `tree.cjs` :7 parses `ls-tree` lines with a regex. git would quote a path with unusual characters, and such a file's label would then be wrong. My `-z` listing found the same file counts, so none was lost here.

## Corrections, mine
- **My first sparse-checkout set wrote `C:/Program Files/Git/exo_memory/...` as the pattern.** Git Bash converted the leading `/`. I reran it with `MSYS_NO_PATHCONV=1`. Nothing was checked out wrong, but the first worktree was empty.
- **I drafted the cold run before checking the game list.** `--wait-game` was already waiting when I started reading, and I took no timing until it cleared. That was the order the core asks for, but I only learnt why it hung by reading `heavy-run.js` :905-922 and the profile's `games` field.

## Left out, and on disk
- **Left out:**
  - A full unbatched re-embed of the index, so the silence rate and ranks under one-text embedding are not given (see §3).
  - The onnx graph's quantize operator was not opened, so the cause in §3 is inferred.
  - No target path, label, his words or target text appear in this file or in my evidence.
- **Evidence:** `C:/consonance-scratch/c-d745-probe-review-ev/`

  | file | sha256 prefix |
  |---|---|
  | `indep.mjs` | 1b8c63dfe4be0785 |
  | `indep.json` | 889874acb5ceb8fa |
  | `batch.mjs` | c08620600f82cad3 |
  | `batch.json` | 878ecfb6ad2c5d98 |
  | `same.mjs` | 8badf00706894593 |
  | `same.json` | ee91eabaebf8924f |
  | `cold-C.json` | 187fd258ee33bc13 |

  It also holds `cold-C.txt` and the `.err` logs. Numbers and ids only.
- Nothing is left running. I wrote nothing into E's folder.
- Worktree `C:/consonance-scratch/c-d745-probe-review`, branch `d745-probe-review-C`, sparse. It holds this file, its carry and my map line.

Peak context: 98,133 tokens. checked: `node C:/consonance-scratch/c-d738-floor-ev/peak.js` over `0845a868-38f2-4cc2-b45a-431e0c088fb1.jsonl` → requests 49, peak context 98133. That figure is before writing this file.

BASE: C:/consonance-scratch/c-d745-probe-review b9c2f607da0a5d865264b9e94d83a22dce6d5570
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d745_encoder_probe_2026-12-19.md; C:/consonance-scratch/e-d745-encoder-probe/exo_memory/handback/p-d745-encoder-probe-E_2026-12-19.md; exo_memory/loop/diversity_c1/README.md :25-45; exo_memory/loop/diversity_c1/score-c1-run2.mjs :15-60; dev/diversity/block-net.cjs; dev/diversity/score-deps/package-lock.json (hash); exo_memory/handback/p-d744-cut-prefix-review-B_2026-12-19.md (grep); exo_memory/map/README.md :29-56; C:/consonance-scratch/e-d745-gte/{enc.mjs, cold.mjs, build.mjs, score.mjs, block-net.cjs, package.json, package-lock.json, run-build.sh, ev/PASSAGE_RULE.md, ev/tree.cjs, ev/result-745.json, ev/result-745-run1.json, idx/build.json, logs/*}; C:/consonance-scratch/e-d744-lane-reach-ev/{lanes.js :1-14 (grep), lanes744.js :5-7, run744.js :18}; consonance/tools/heavy-run.js :175-183, :905-960, --status, --wait-game
NEXT: Harmonia land D745 when probe-review and host-design are handed on
