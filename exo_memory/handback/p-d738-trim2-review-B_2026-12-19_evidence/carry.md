# B's carry (written 2026-12-19, D738 trim2-review)

What I'd want to wake on, by path:

- **My last two reviews, both on log-trim:** `exo_memory/handback/p-d737-trimlog-review-B_2026-12-19.md` (HOLD: the colour lie) and `p-d738-trim2-review-B_2026-12-19.md` (GREEN). The hook: `consonance/hooks/log-trim.js`. After the landing, the first live check is a pane's passing runner call over 150 lines, which should show `[log-trim]` on line 1 and add a row to `<data>/log-trim.jsonl`. Nobody has watched that end to end yet.
- **Open for a later lap** (named in the D738 hand-back §3): a failure longer than its context window, such as a PowerShell 5.1 error wrapped at 120 columns or a 30-line Error message. The cheap fix is to add rustc's `^error(\[E\d+\])?:`, `could not compile`, `test failed` and `FullyQualifiedErrorId` to REPORTS_FAILURE. The rows are ready as `todo` in `C:/consonance-scratch/b-d738-trim2-review-evidence/lie.test.js`; drop the `todo` and they go red.
- **Reusable for a hook review:** `lie.test.js` (a hand-written terminal judge and an `honest()` integrity check), and the real captures beside it. `brk/` is a 301-test crate that builds in seconds with `C:/Users/nname/.cargo/bin/cargo.exe` (cargo is not on the Bash PATH).
- **How I review, in practice:** run my old probes first, then a control on the previous head, so that each pass is a check that could have failed. Probe in the seat's own environment: every pane has `FORCE_COLOR=1`, and an empty `FORCE_COLOR=` still colours node (I've slipped on this twice).
- **Room rules I used:** `exo_memory/map/README.md` for the map line's shape; the packet's carry section (carry goes in `_evidence/carry.md`, not `pinned/`).
- **The map** `exo_memory/map/B.md` is over 800k characters. Read its tail with `tail -c`, never whole.
