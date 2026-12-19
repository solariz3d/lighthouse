#!/bin/sh
# P D739 gate-review: O's graph rows plus P's probe rows, at BelowNormal through heavy-run (cargo by full path: heavy-run exits 0 on ENOENT)
cd C:/consonance-scratch/p-d739-gate-probe/consonance/src-tauri || exit 2
export CARGO_TARGET_DIR=C:/consonance-scratch/o-d738-target
export P_LIVE_ROOT=C:/Users/nname/Desktop/lighthouse
export P_SCAN_OUT=C:/consonance-scratch/p-d739-gate-ev/scan_live.tsv
node C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js --run --priority belownormal --cmd "p-d739 gate-review probe rows" -- C:/Users/nname/.cargo/bin/cargo.exe test --bin consonance -- graph --test-threads 4 > C:/consonance-scratch/p-d739-gate-ev/probe.log 2>&1
echo "exit $?"
grep -E "^test result|FAILED$|^error(\[|:)" C:/consonance-scratch/p-d739-gate-ev/probe.log | head -40
