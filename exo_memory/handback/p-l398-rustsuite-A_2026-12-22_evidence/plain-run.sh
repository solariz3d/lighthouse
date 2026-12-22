#!/usr/bin/env bash
# plain-run.sh <label>: the packet's command exactly, `cargo test --no-fail-fast`, binaries already built.
set -u
OUT=/c/consonance-scratch/a-l398-evidence
export CARGO_TARGET_DIR="C:/consonance-scratch/a-l398-target"
CARGO="$HOME/.cargo/bin/cargo.exe"
cd /c/consonance-scratch/a-l398-rustsuite/consonance/src-tauri || exit 2
t0=$(date +%s.%N)
timeout 3000 "$CARGO" test --no-fail-fast > "$OUT/$1-run.txt" 2>&1
echo $? > "$OUT/$1-run.exit"
t1=$(date +%s.%N)
awk -v a="$t0" -v b="$t1" 'BEGIN{printf "RUN_WALL %.1f\n", b-a}' > "$OUT/$1-wall.txt"
cat "$OUT/$1-wall.txt"; echo "exit $(cat "$OUT/$1-run.exit")"; grep -c Compiling "$OUT/$1-run.txt"; grep 'test result' "$OUT/$1-run.txt" | awk '{p+=$4; f+=$6; i+=$8} END{print p" passed; "f" failed; "i" ignored"}'
