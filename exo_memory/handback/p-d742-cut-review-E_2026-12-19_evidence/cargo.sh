#!/bin/bash
# usage: cargo.sh <log> [test filters...]  (E's D742 evidence worktree; shared target dir C:/consonance-scratch/.build/E)
log="$1"; shift
export PATH="/c/Users/nname/.cargo/bin:$PATH"
export CARGO_TARGET_DIR='C:\consonance-scratch\.build\E'
cargo test --manifest-path 'C:/consonance-scratch/e-d742-cut-review-ev/consonance/src-tauri/Cargo.toml' --bin consonance -- "$@" > "$log" 2>&1
rc=$?; echo "rc=$rc" >> "$log"; exit $rc
