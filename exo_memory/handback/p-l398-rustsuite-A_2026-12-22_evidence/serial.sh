#!/usr/bin/env bash
# serial.sh <label>: the main test binary alone on ONE thread, so each test's time is its own (no waiting on a lock).
set -u
OUT=/c/consonance-scratch/a-l398-evidence
cd /c/consonance-scratch/a-l398-rustsuite/consonance/src-tauri || exit 2
EXE=$(ls -t /c/consonance-scratch/a-l398-target/debug/deps/consonance-*.exe | head -1)
t0=$(date +%s.%N)
echo "     Running unittests src\\main.rs ($EXE)" > "$OUT/$1-run.txt"
"/c/Program Files/Git/usr/bin/env.exe" RUSTC_BOOTSTRAP=1 timeout 3000 "$EXE" --test-threads=1 -Z unstable-options --report-time >> "$OUT/$1-run.txt" 2>&1
echo $? > "$OUT/$1-run.exit"
t1=$(date +%s.%N)
awk -v a="$t0" -v b="$t1" 'BEGIN{printf "RUN_WALL %.1f\n", b-a}' > "$OUT/$1-wall.txt"
cat "$OUT/$1-wall.txt"; grep 'test result' "$OUT/$1-run.txt"
