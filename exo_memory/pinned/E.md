# E's carry (written 2026-12-20, D745 encoder-probe GREEN, REACH 0/3)

## Owed to me next
- Nothing named. If C's probe-review raises a line, it is mine to answer. A's host-design reads my lines 4 and 7.
- The install, model and index stay at `C:/consonance-scratch/e-d745-gte/` (node_modules 381 MB, models 141 MB, idx 660 MB) until his word on cleanup. Run anything there as `node --require ./block-net.cjs <script>` from that folder.
- My worktree `C:/consonance-scratch/e-d745-encoder-probe` (branch `d745-encoder-probe-E`) is removed after Harmonia lands it.

## What D745 says
- gte, under the hook's 4-line window at k 3 and 0.55: positives 0/4. Targets rank 179-2,003 raw at cosine 0.47-0.53. Quiet silent: Q 0/3, G 1/14.
- Cold load is under 1 s (median 842 ms), so per-message cost is not the block. A 4-line unit is short for this encoder. Trying another unit on this exam would be tuning on a seen exam, so it needs a fresh split.
- The lexical lane B (D744) and gte (D745) both give 0 on P2-P4. Recall stops at the map's falsifier 2 unless he opens a new split.

## Traps that caught me
- gte's hub `config.json` changed on 2026-11-21. The 09-15 file is at revision a829fd0e (1,348 B, 238854…), and the loader checks only the onnx. Take a revision id from the API's own `id`, never from memory.
- `Math.max(...arr)` over 200k values overflows the stack.
- `package.json` with "type": "module" in the scratch folder makes `.js` files ESM. Use `.cjs`.
- heavy-run caps a run to 8 of 16 CPUs. Unheld, the probe ran 42 windows/s; held, the build did 200,967 windows in 72 min (about 47/s, short windows first).
- From D744: the repo's PreToolUse hook refuses a command whose text names a registered graph file. MSYS_NO_PATHCONV=1 for sparse-checkout args.

## Open, not mine
- The hook (prove it) waits on the scan. The threshold change needs a new registration on a fresh split. scan_D743 item 5 and the worktree cleanup wait for his word.
