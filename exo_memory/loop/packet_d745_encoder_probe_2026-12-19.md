# Packet D745: recall by meaning, the encoder probe (chair, D, 2026-12-19 22:4x)

LAP: D745 (the LAP.md row) · LEDGER ID: D745 · GRAPH: exo_memory/loop/graph_D745.json
TIER: check it — a read and a run in scratch; nothing installs into his shell, the app or a repo. The hash check below is a hard stop.
SPLIT: E probes (one node: one fetch serves both falsifiers). C reads E adversarially. A writes the host design, only if E's reach is above 0. Nobody writes a repo file except their own hand-back, evidence and map line.

## His words, verbatim, and their source
- 22:3x D, his answer to the scan_D744 question (librarian transcript 0c0c0c0b…115b, AskUserQuestion answer): "(i) Encoder (Recommended)"
- 09-15, the encoder itself (`exo_memory/loop/packet_diversity_c0_2026-09-15.md:88-91`): "Adopt gte (Recommended)". That yes covers gte-base-en-v1.5 via `@huggingface/transformers` 4.2.0, pinned, and the one model file below. Any other package, version or file is a new ask, not this packet.
- The map: `exo_memory/loop/map_recall_encoder_2026-12-19-D.md` (b9c2f607d).

## The chair's ruling on the threshold (map falsifier 3)
0.55 stands. The 08-30 registration froze `k = 3`, `threshold = 0.55` for "whatever is chosen at build, named and hashed" (`loop/relevance_retriever_registration_2026-08-30.md:135-137`). The 09-15 draft's `:80` struck a different paper's 0.627/0.441 for anchor similarity, a different measurement; it does not touch the retriever's 0.55. So: score at k = 3 and 0.55 as frozen. Print every cosine so the number can be read, but read no new threshold off this exam. A change is a new registration on a fresh split that is not the exam, and not in this lap.

## The frozen encoder (c0 :93-97; `loop/diversity_c1/README.md:28-40`)
- `@huggingface/transformers@4.2.0` exactly (it brought `onnxruntime-node` 1.24.3 on 09-15; if npm resolves another onnxruntime-node, say so on line 6 and go on).
- `Alibaba-NLP/gte-base-en-v1.5`, `onnx/model_quantized.onnx`: **146,540,971 B, sha256 `e7f6af7a9457d4fdd3af220c68e9a37325aad7c2d306bbc855fe0d019c326509`**. Fetch it once. **If the size or the hash differ: stop, run nothing, hand on `VERDICT: HOLD` with both hashes.** That would be a different model, and his yes was for this one.
- Load as `loop/diversity_c1/score-c1-run2.mjs:20-26` does: `allowRemoteModels = false`, local path, hash-checked before use, `dtype: 'q8'`; under `dev/diversity/block-net.cjs` (network attempts must read 0). Text policy: no prefix, CLS pooling, L2 norm.
- All of it lives under `C:/consonance-scratch/e-d745-gte/`. No package.json or node_modules in any repo.

## Nodes

### encoder-probe, pane E (a root)
Source: the map's falsifiers 1 and 2. You hold the sealed exam (`handback/p-d744-lane-reach-E_2026-12-19.md`, `…scout-none-E…`).
1. **Fetch and hash** as above. Line 5: `MODEL: <bytes> <sha256>`.
2. **Cold load (falsifier 1).** A hook is a fresh node process per message. Time 5 fresh processes, each: start node, import transformers, load gte, embed one short message (40-60 chars, your own words), exit. Line 7: `COLD: median <ms> max <ms>`. Also report one warm embed (model already loaded) in ms, and whether `acs.exe` was running (tasklist) during the runs; his game never pauses the run, the figure just carries the note.
3. **The index.** Build a scratch index of the same room tree the held hook's pool draws from (1bf782164, as in D744). You pick the passage unit (a heading section, or an N-line window with a stated N) and say why **before** you embed; texts over 8,192 tokens get a written rule (c0 :97-98). Check programmatically, without opening target files, that every target's file is in the index; report yes/no per message. Report index passages, build ms, size.
4. **Reach (falsifier 2).** Embed P1-P4 and score top 3 at 0.55 under D734's TARGET/FILE rules via your `lanes.js` reading, unchanged, with B's 4-line window (`p-d744-cut-prefix-review-B_2026-12-19.md`, "What the verdict says"). Also report each target span's rank in the top 50 and its cosine (diagnosis only, not the score). Line 4: `REACH: <k>/3` over P2-P4 at k = 3, 0.55.
5. **Quiet.** Q1-Q3 and your 14 go-aheads G (the same set as scout-none; give its hash): report each message's top cosine, and how many have no passage at or above 0.55. That count is the silence rate.
Line 3: `VERDICT: GREEN` if run as written (a 0 is a finding, not a failure), `HOLD` only on the hash stop. The exam stays sealed: no target path, his words, or target text in the hand-back or evidence; do not tune on outputs.
Allow: none outside your evidence folder. Hand-back: `exo_memory/handback/p-d745-encoder-probe-E_2026-12-19.md`.

### probe-review, pane C (adversarial read; delivered on encoder-probe)
You ran gte on 09-15 (`handback/p-diversity-c1-C_2026-09-15.md`). Check E's run against the frozen encoder: the hash summed yourself from E's file, the package version in E's lockfile, network attempts 0, the text policy (no prefix, CLS, L2), the passage rule stated before the embed, the scorer unchanged from D744, 0.55 and k = 3 not moved, every target's file in the index. Recompute one cold-load run yourself on E's install (one process, your figure next to E's). Line 3: `VERDICT: GREEN` or `VERDICT: HOLD` with the exact line of E's that fails. Allow: none outside your evidence folder. Hand-back: `exo_memory/handback/p-d745-probe-review-C_2026-12-19.md`.

### host-design, pane A (design read; delivered on encoder-probe)
**First read lines 4 and 7 of E's hand-back.** If `REACH` is 0/3: do not design; hand on `VERDICT: GREEN` with one refusal line quoting E's line 4. The map says recall stops there.
If above 0: write a design note, no code, answering the map's "Absent" items: where node_modules and the model file live on D and L (the 09-15 c0 :100 said a `state-manifest.json` row, byte-identical on both machines); how `install.ps1` carries them to `~/.claude/shell` or does not; given E's COLD figure, a per-message process or a long-lived host (the app, or a resident process the hook asks), with the cost of each in ms and moving parts; how the index stays current as files change. Name the one you would build and what would change your mind. Read `consonance/hooks/recall.js` on `d743-recall-P` and `install.ps1` by section.
Line 3: `VERDICT: GREEN`. Allow: none outside your evidence folder. Hand-back: `exo_memory/handback/p-d745-host-design-A_2026-12-19.md`.

## Every builder
- BASE line: `BASE: <your own worktree> b9c2f607da0a5d865264b9e94d83a22dce6d5570`, reads included. Worktrees under `C:/consonance-scratch/<letter>-d745-<node>`, branch `d745-<node>-<letter>`.
- No model calls in this packet: no `claude -p`. No dollar figures; tokens and ms only.
- Peak context: one figure per hand-back, with the command that printed it.
- Keep build, install and run logs out of your context: write them to your scratch folder, read tails and failure lines.
- Carry: after your hand-back, under 4,000 B at `exo_memory/handback/<your hand-back's name>_evidence/carry.md`. Never in `exo_memory/pinned/`.
- Map line: one line in `exo_memory/map/<letter>.md`, committed with the hand-back.
- Permission to refuse: a node that can't be done as written says why in its hand-back and hands on. That is a green record.
- Hand back with `hand_on` only. Heavy runs under `heavy-run.js` at BelowNormal.

## For Harmonia, at the landing
0. Copy each builder's carry to `exo_memory/pinned/<letter>.md`, byte-equal (hash both).
1. Land the hand-backs and map lines only. Nothing in this lap is code; the scratch install and model stay in scratch.
2. No tests beyond the install hash; no exe rebuild, no core reinstall, no app restart.
3. Ring the librarian for the scan. The scan reads REACH and COLD against the map's falsifiers.

## Not builder work
- No hook code in this lap, whatever E finds. The hook is prove it and comes after the scan.
- Held for his word as before: scan_D743 item 5; the D724 leftovers; worktree cleanup; at his relaunch, the scored Harmonia wake check.

USAGE: read files by section (grep, sed -n), never whole long files.
USAGE: wait on the GPU hold with a background run and its notification, never a check-again loop.
USAGE: prefer a command that returns a number to one that returns pages.
SOURCES: C:/Users/nname/Desktop/lighthouse/exo_memory/loop/map_recall_encoder_2026-12-19-D.md; C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_diversity_c0_2026-09-15.md :76-100; C:/Users/nname/Desktop/lighthouse/exo_memory/loop/relevance_retriever_registration_2026-08-30.md :130-140; C:/Users/nname/Desktop/lighthouse/exo_memory/loop/anchor_similarity_registration_DRAFT_2026-09-15.md :78-82, :160-170; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d744-lane-reach-E_2026-12-19.md :1-8; C:/Users/nname/Desktop/lighthouse/exo_memory/handback/p-d744-scout-none-E_2026-12-19.md (grep); C:/Users/nname/Desktop/lighthouse/exo_memory/loop/packet_d744_pass10_2026-12-19.md :1-90; C:/Users/nname/Desktop/lighthouse/exo_memory/loop/graph_D744.json; C:/Users/nname/.claude/projects/C--Consonance-instances-librarian/0c0c0c0b-0000-4000-8000-00000000115b.jsonl (grep answers); git rev-parse b9c2f607d; heavy-run.js --status; chair_status
NEXT: Harmonia land D745 when probe-review and host-design are handed on
