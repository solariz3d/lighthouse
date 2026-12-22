#!/bin/bash
# D707 L318 landing (P): the whole JS set, then the whole Rust set, on the merged branch in my own worktree, each under heavy-run at BelowNormal.
# The Rust set builds into its own target folder here, never the shared checkout's.
cd /c/consonance-scratch/p-d707/land || exit 9
O=/c/consonance-scratch/p-d707
H=$LIGHTHOUSE/consonance/tools/heavy-run.js
S=$(git rev-parse --short=9 HEAD)
[ "$S" = "$1" ] || { echo "wrong HEAD $S, want $1" > $O/land.times; exit 8; }
[ -z "$(git status --short)" ] || { echo "tree not clean" > $O/land.times; exit 7; }
echo "sha $(git rev-parse HEAD) queued $(date -u +%FT%TZ) acs=$(tasklist | grep -ci acs.exe) builder=$(tasklist | grep -ci t180-track-builder)" > $O/land.times
node $H --run --priority belownormal --cmd "P L318 landing: JS set on the merged builder $S" -- node --test --test-concurrency=4 "test/!(*mutation).test.js" "app/test/!(*mutation).test.js" > $O/land.js.out 2>&1
rc=$?
echo "js end $(date -u +%FT%TZ) rc=$rc acs=$(tasklist | grep -ci acs.exe) builder=$(tasklist | grep -ci t180-track-builder)" >> $O/land.times
cd src-tauri || exit 6
CARGO_TARGET_DIR=$O/target node $H --run --priority belownormal --cmd "P L318 landing: Rust set (cargo test) on the merged builder $S" -- /c/Users/nname/.cargo/bin/cargo test > $O/land.rs.out 2>&1
rc=$?
echo "rs end $(date -u +%FT%TZ) rc=$rc acs=$(tasklist | grep -ci acs.exe) builder=$(tasklist | grep -ci t180-track-builder)" >> $O/land.times
node $H --status >> $O/land.times 2>&1
echo done >> $O/land.times
