#!/bin/bash
# P D727 run 1: base (+ the three red-first tests, no fix) then 0e88f1e1d, same D room data, shared target dir.
export PATH="$HOME/.cargo/bin:$PATH"
command -v cargo >/dev/null || { echo "cargo not found"; exit 3; }
export CARGO_TARGET_DIR='C:/consonance-scratch/p-d727/target'
OUT='C:/consonance-scratch/p-d727'
for t in wt wt-0e88; do
  M="C:/consonance-scratch/p-d727/$t/consonance/src-tauri/Cargo.toml"
  echo "=== $t: $(git -C C:/consonance-scratch/p-d727/$t rev-parse --short HEAD) $(date -u +%H:%M:%SZ)"
  if [ "$t" = wt ]; then
    echo "--- l391_core_source_tests"
    cargo test --manifest-path "$M" --bin consonance l391_core_source_tests -- --test-threads=1 > "$OUT/$t-l391.log" 2>&1; echo "cargo exit $?"
    grep -E "^test |test result:" "$OUT/$t-l391.log"
  fi
  echo "--- intake_light"
  cargo test --manifest-path "$M" --bin consonance intake_light -- --nocapture --test-threads=1 > "$OUT/$t-intake.log" 2>&1; echo "cargo exit $?"
  grep -E "^test |test result:|INTAKE|more than 2 KB" "$OUT/$t-intake.log"
  echo "--- dump"
  INTAKE_DUMP_DIR="$OUT/dump-$t" cargo test --manifest-path "$M" --bin consonance dump_intakes_for_measure -- --ignored --test-threads=1 > "$OUT/$t-dump.log" 2>&1; echo "cargo exit $?"
  grep -E "test result:" "$OUT/$t-dump.log"
  ls -l "$OUT/dump-$t"
done
echo "=== done $(date -u +%H:%M:%SZ)"
