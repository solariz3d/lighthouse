#!/bin/bash
# D756 re-land (Harmonia): each red row of the full check, read at three trees by the same commands:
# base 3fa54a453, mid f06eea77a (base + A's branch), ours 3fcb2de42 (mid + main 7d7ac2d76). Cargo rows have timeouts.
EV=C:/consonance-scratch/r-d756-reland-ev/reds; mkdir -p "$EV"
CARGO=/c/Users/nname/.cargo/bin/cargo.exe
export CARGO_TARGET_DIR='C:\consonance-scratch\.build\R'
for t in base:C:/consonance-scratch/r-d756-base mid:C:/consonance-scratch/r-d756-mid ours:C:/consonance-scratch/r-d756-reland; do
  n=${t%%:*}; d=${t#*:}; cd "$d" || exit 1
  echo "== $n $(git rev-parse HEAD) dirty=$(git status --porcelain --untracked-files=no | wc -l)"
  for f in forget-rate sourced; do
    node --test --test-reporter=tap consonance/tools/$f.test.js > "$EV/$f.$n.tap" 2>&1
    echo "$n $f: $(grep -E '^# (tests|pass|fail) ' "$EV/$f.$n.tap" | tr '\n' ' ') :: $(grep -E '^\s*not ok' "$EV/$f.$n.tap" | sed -E 's/^\s*not ok [0-9]+ - //' | tr '\n' '|')"
  done
  timeout 1200 "$CARGO" test --manifest-path consonance/src-tauri/Cargo.toml --bin consonance -- --nocapture intake_light_tests::light_the_librarian_worst_case_intake_is_under_145_000 mcp::haiku_read_tests:: > "$EV/cargo.$n.log" 2>&1
  echo "$n cargo rc=$? :: $(grep -E '^test result' "$EV/cargo.$n.log") :: $(grep -oE 'LIBRARIAN WORST CASE \(light\) [0-9]+ B' "$EV/cargo.$n.log") :: FAILED: $(grep -E '^test .* FAILED$' "$EV/cargo.$n.log" | awk '{print $2}' | tr '\n' ' ')"
done
