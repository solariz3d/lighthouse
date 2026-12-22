#!/bin/bash
EV=C:/consonance-scratch/b-d751-briefs-ev
cd C:/consonance-scratch/b-d751-briefs || exit 9
export CARGO_TARGET_DIR=C:/consonance-scratch/c-d751-form-target
echo "tree $(git rev-parse HEAD) dirty=$(git status --porcelain --untracked-files=no | wc -l)"
for t in consumer-relabel core-names gen-consumer identity-diff lap-row whats-live; do
  s=$(date +%s); node consonance/tools/$t.test.js > "$EV/$t.log" 2>&1; rc=$?
  echo "JS $t RC $rc SECS $(( $(date +%s) - s ))"
done
s=$(date +%s)
/c/Users/nname/.cargo/bin/cargo.exe test --manifest-path consonance/src-tauri/Cargo.toml --bin consonance -- committee_brief_tests:: lap_holders:: trailer:: > "$EV/cargo.log" 2>&1
echo "CARGO RC $? SECS $(( $(date +%s) - s ))"
grep "^test result" "$EV/cargo.log"
