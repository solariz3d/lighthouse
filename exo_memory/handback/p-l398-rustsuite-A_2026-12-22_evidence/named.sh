#!/usr/bin/env bash
# named.sh <label> <cargo test args...>   builds (timed apart) then runs `cargo test <args>` with per-test times
set -u
LABEL="$1"; shift
OUT=/c/consonance-scratch/a-l398-evidence
export CARGO_TARGET_DIR="C:/consonance-scratch/a-l398-target"
CARGO="$HOME/.cargo/bin/cargo.exe"
RUNNER="target.x86_64-pc-windows-msvc.runner=['C:/Program Files/Git/usr/bin/env.exe','RUSTC_BOOTSTRAP=1']"
cd /c/consonance-scratch/a-l398-rustsuite/consonance/src-tauri || exit 2
t0=$(date +%s.%N)
"$CARGO" test --no-run > "$OUT/$LABEL-build.txt" 2>&1
echo $? > "$OUT/$LABEL-build.exit"
t1=$(date +%s.%N)
if [ "$(cat "$OUT/$LABEL-build.exit")" != "0" ]; then tail -40 "$OUT/$LABEL-build.txt"; exit 1; fi
timeout 3000 "$CARGO" test --no-fail-fast --config "$RUNNER" "$@" > "$OUT/$LABEL-run.txt" 2>&1
echo $? > "$OUT/$LABEL-run.exit"
t2=$(date +%s.%N)
awk -v a="$t0" -v b="$t1" -v c="$t2" 'BEGIN{printf "BUILD_WALL %.1f\nRUN_WALL %.1f\n", b-a, c-b}' > "$OUT/$LABEL-wall.txt"
cat "$OUT/$LABEL-wall.txt"; echo "run exit $(cat "$OUT/$LABEL-run.exit")"
grep -E '^test result|^test .*FAILED|panicked|^error' "$OUT/$LABEL-run.txt" | head -40
