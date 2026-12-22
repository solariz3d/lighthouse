#!/bin/sh
export CARGO_TARGET_DIR=C:/consonance-scratch/a-d739-target
cd C:/consonance-scratch/a-d758-cut/consonance/src-tauri
echo "HEAD $(git rev-parse --short HEAD) start $(date -u +%H:%M:%SZ)"
"$USERPROFILE/.cargo/bin/cargo.exe" test --bin consonance --no-fail-fast > C:/consonance-scratch/a-d758-fix-ev/full-test.txt 2>&1
rc=$?
echo "cargo test rc $rc end $(date -u +%H:%M:%SZ)"
