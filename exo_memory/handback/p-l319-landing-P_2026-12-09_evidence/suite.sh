#!/bin/bash
# D708 L319 landing (P): the whole JS set, the whole Rust set, then the release installer, on the merged branch in my own worktree,
# each under heavy-run at BelowNormal. Builds go to my own target folder, never the shared checkout's.
cd /c/consonance-scratch/p-d707/land || exit 9
O=/c/consonance-scratch/p-d708
H=~/Desktop/lighthouse/consonance/tools/heavy-run.js
S=$(git rev-parse --short=9 HEAD)
[ "$S" = "$1" ] || { echo "wrong HEAD $S, want $1" > $O/times; exit 8; }
[ -z "$(git status --short)" ] || { echo "tree not clean" > $O/times; exit 7; }
echo "sha $(git rev-parse HEAD) queued $(date -u +%FT%TZ) acs=$(tasklist | grep -ci acs.exe) builder=$(tasklist | grep -ci t180-track-builder)" > $O/times
node $H --run --priority belownormal --cmd "P L319 landing: JS set on the merged builder $S" -- node --test --test-concurrency=4 "test/!(*mutation).test.js" "app/test/!(*mutation).test.js" > $O/js.out 2>&1; rc=$?
echo "js end $(date -u +%FT%TZ) rc=$rc acs=$(tasklist | grep -ci acs.exe) builder=$(tasklist | grep -ci t180-track-builder)" >> $O/times
cd src-tauri || exit 6
CARGO_TARGET_DIR=/c/consonance-scratch/p-d707/target node $H --run --priority belownormal --cmd "P L319 landing: Rust set (cargo test) on the merged builder $S" -- ~/.cargo/bin/cargo test > $O/rs.out 2>&1; rc=$?
echo "rs end $(date -u +%FT%TZ) rc=$rc" >> $O/times
cd ..
[ "$(git rev-parse --short=9 HEAD)" = "$S" ] && [ -z "$(git status --short)" ] || { echo "moved or dirty before build" >> $O/times; exit 5; }
PATH="$HOME/.cargo/bin:$PATH" CARGO_TARGET_DIR=/c/consonance-scratch/p-d707/target node $H --run --priority belownormal --cmd "P L319 landing: release build of the merged builder $S" -- node src-tauri/release.cjs > $O/build.out 2>&1; rc=$?
echo "build end $(date -u +%FT%TZ) rc=$rc" >> $O/times
node $H --status >> $O/times 2>&1
echo done >> $O/times
