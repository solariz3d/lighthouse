#!/usr/bin/env bash
# timed-run.sh <worktree> <outdir> <label>
# Builds the test binaries (timed apart), then runs the whole cargo test set with libtest's own
# per-test clock (--report-time). On stable that flag needs RUSTC_BOOTSTRAP in the TEST BINARY's
# environment only, so it is set by a cargo runner (env.exe), never for cargo or rustc: setting it
# for cargo recompiles every crate whose build script watches it.
set -u
WT="$1"; OUT="$2"; LABEL="$3"
export CARGO_TARGET_DIR="C:/consonance-scratch/a-l398-target"
CARGO="$HOME/.cargo/bin/cargo.exe"
RUNNER="target.x86_64-pc-windows-msvc.runner=['C:/Program Files/Git/usr/bin/env.exe','RUSTC_BOOTSTRAP=1']"
cd "$WT/consonance/src-tauri" || exit 2
mkdir -p "$OUT"
t0=$(date +%s.%N)
"$CARGO" test --no-run > "$OUT/$LABEL-build.txt" 2>&1
echo $? > "$OUT/$LABEL-build.exit"
t1=$(date +%s.%N)
timeout 3000 "$CARGO" test --no-fail-fast --config "$RUNNER" -- -Z unstable-options --report-time > "$OUT/$LABEL-run.txt" 2>&1
echo $? > "$OUT/$LABEL-run.exit"
t2=$(date +%s.%N)
awk -v a="$t0" -v b="$t1" -v c="$t2" 'BEGIN{printf "BUILD_WALL %.1f\nRUN_WALL %.1f\n", b-a, c-b}' > "$OUT/$LABEL-wall.txt"
cat "$OUT/$LABEL-wall.txt"
