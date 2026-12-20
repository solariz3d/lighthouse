# Map: recall by meaning, the encoder route (librarian, D, 2026-12-19 22:3x)

His answer, 22:3x D, to the scan_D744 question (route (i) or (ii)): **"(i) Encoder (Recommended)"**.
The chair splits. This is the room linked to the ask.

## The encoder is already his, since 09-15
- `loop/packet_diversity_c0_2026-09-15.md:88-91`: asked to adopt gte-base-en-v1.5 via `@huggingface/transformers` 4.2.0, pinned, "the repo's first npm dependency plus a 147 MB model file". His words, verbatim: "Adopt gte (Recommended)". So no new dependency question is owed, as long as it is this package, this version and this file.
- Frozen (c0 :93-97; `loop/diversity_c1/README.md:28-40`): `onnx/model_quantized.onnx` 146,540,971 B, sha256 `e7f6af7a9457d4fdd3af220c68e9a37325aad7c2d306bbc855fe0d019c326509`; transformers 4.2.0 (it brought `onnxruntime-node` 1.24.3); loaded by `AutoModel.from_pretrained(id, { dtype: 'q8' })` with no hub revision; text policy no prefix, CLS pooling, L2 norm. 4.2.0 runs gte through a base-class fallback, so a version change can change the numbers (c0 :94-95).
- How it was loaded and hash-checked before use: `loop/diversity_c1/score-c1-run2.mjs:20-26` (`allowRemoteModels = false`, local path, throws on a hash mismatch). The network-blocking preload: `dev/diversity/block-net.cjs`.
- 09-15's trial: nomic-embed-text-v1.5 failed long context; gte passed (c0 :81-84). Do not re-pick.

## Absent, said plainly
- **The model file is not on D now.** README :40 names two pane scratchpad copies; neither exists (`find .../AppData/Local/Temp/claude -maxdepth 8 -name model_quantized.onnx` -> nothing). Re-fetch it. If it does not hash to e7f6af7a…, stop and ring: that would be a different model, and his yes was for this one.
- **The hooks have no npm dependencies.** `consonance/hooks/recall.js:68-71` on `d743-recall-P` requires only builtins, and `consonance/` has no package.json. Where node_modules lives, and how install.ps1 carries it to `~/.claude/shell`, is unmapped. That is the first real design call.
- **No index of the room exists.** Every message needs the room's passages embedded ahead of time, kept current as files change.

## The live falsifiers
1. **The "no wait per message" claim is mine and untested** (I said it to him in the scan_D744 question). A hook is a fresh node process per message, and loading a 147 MB ONNX model in each one may cost seconds. Run first: time a cold `node` load of gte plus one embed of a short message, network off. If it is slow, the encoder needs a long-lived host (the app, or a small resident process), and the hook asks that host.
2. **Reach before build** (scan_D744 :29): on E's sealed exam, embed P2-P4 against the room's passages. If the target files are not in the top k, no retriever finds them from his words, and recall stops. This is a read and a run, E's (it holds the exam). It needs only the model and a scratch index, no hook.
3. **The threshold is not settled.** The 08-30 registration froze `k = 3`, `threshold = 0.55` with the encoder unnamed (`loop/relevance_retriever_registration_2026-08-30.md:135-137`), and it says only a new registration on a fresh split can change them. The 09-15 draft struck the paper's thresholds for gte (`loop/anchor_similarity_registration_DRAFT_2026-09-15.md:80`). For gte, 0.55 is a number no one has measured. Either register it before the exam is read, or register a new value on a split that is not the exam. The two records disagree, and the chair rules.

## Prior attempts (do not repeat)
- Five lexical/scout passes, 12-15 to 12-19: positives 1 of 4 each time; lane B 0/90 (scan_D744).
- The cut-prefix label rule is still right for any retriever's labels (`p-d744-cut-prefix-P_2026-12-19.md:25`). The scorer's window is 4 lines, not 3 (B, "What the verdict says").
- Quiet: with cosine, the judge is the threshold, not a model's NONE (scout 0/30, scan_D744).

## What to run first
Falsifier 1 (the cold-load timing) and falsifier 2 (the reach on P2-P4) share one fetch of the model, and both come before any hook code. Tier: the probe is a read and a run; the hook that follows is prove it (it puts words in front of a seat).

Written by the librarian seat.
