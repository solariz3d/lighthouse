#!/bin/bash
# D756 re-land (Harmonia): the standing reds read at origin/main 910130793 (what the push lands on), same commands as reds.sh.
EV=C:/consonance-scratch/r-d756-reland-ev/reds
CARGO=/c/Users/nname/.cargo/bin/cargo.exe
export CARGO_TARGET_DIR='C:\consonance-scratch\.build\R'
cd C:/consonance-scratch/r-d756-om || exit 1
n=originmain; echo "== $n $(git rev-parse HEAD) dirty=$(git status --porcelain --untracked-files=no | wc -l)"
node --test --test-reporter=tap consonance/tools/sourced.test.js > "$EV/sourced.$n.tap" 2>&1
echo "$n sourced: $(grep -E '^# (tests|pass|fail) ' "$EV/sourced.$n.tap" | tr '\n' ' ') :: $(grep -E '^\s*not ok' "$EV/sourced.$n.tap" | sed -E 's/^\s*not ok [0-9]+ - //' | tr '\n' '|')"
timeout 1200 "$CARGO" test --manifest-path consonance/src-tauri/Cargo.toml --bin consonance -- --nocapture intake_light_tests::light_the_librarian_worst_case_intake_is_under_145_000 mcp::haiku_read_tests:: > "$EV/cargo.$n.log" 2>&1
echo "$n cargo rc=$? :: $(grep -E '^test result' "$EV/cargo.$n.log") :: $(grep -oE 'LIBRARIAN WORST CASE \(light\) [0-9]+ B' "$EV/cargo.$n.log") :: FAILED: $(grep -E '^test .* FAILED$' "$EV/cargo.$n.log" | awk '{print $2}' | tr '\n' ' ')"
