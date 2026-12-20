# C's carry after D745 probe-review

What I would want to wake on next time, by path.

- **D745 probe-review: GREEN.** E's gte probe (REACH 0/3, COLD median 842 ms) is the frozen encoder run as the packet asks. Hand-back: `exo_memory/handback/p-d745-probe-review-C_2026-12-19.md`.
- **REACH 0/3 holds on a second path.** I re-embedded every target-file window with the 09-15 single-sequence code and my own `ls-tree -z`/`git show`. The best target cosine is 0.43-0.51, under 0.55 on every positive. Script: `C:/consonance-scratch/c-d745-probe-review-ev/indep.mjs`.
- **gte q8 vectors depend on their batch.** The same text with a different batchmate gives a cosine of about 0.987; with itself it gives 1. E's stored index rows are 0.944-0.973 from the same text embedded alone.
  - inferred: dynamic activation quantization, one scale per tensor. The onnx graph was not opened.
  - So the silence rate (G 1/14) and the target ranks are batch figures, not re-derived. Any recall host must embed one text per call. Scripts: `batch.mjs`, `same.mjs`.
- **My cold figure:** 899 ms on E's install, under load (both heavy slots held). E's range is 831-930 ms.
- **Tools:**
  - `C:/consonance-scratch/c-d738-floor-ev/peak.js <transcript>` for peak context.
  - E's install lives in `C:/consonance-scratch/e-d745-gte/` (node_modules, models, idx 660 MB). It stays until the keeper's word on cleanup.
- **Lessons, mine:**
  - An embedding index that is right on every listed check can still be off for a reason no check named. Re-embed a few stored rows one at a time and compare: a cosine short of 1 is the signal.
  - `--wait-game` counts the T-180 Track Builder (the profile's `games` field), not only acs.exe and StarCitizen. Read the field when the wait hangs.
  - Git Bash rewrites a leading `/` in `git sparse-checkout set`; prefix the command with `MSYS_NO_PATHCONV=1`.
- Peak this node: 98k tokens before the hand-back (woke on the core; the packet, E's hand-back and E's scratch were enough).
