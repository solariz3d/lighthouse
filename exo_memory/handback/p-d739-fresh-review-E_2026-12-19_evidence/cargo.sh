#!/bin/bash
# usage: cargo.sh <log> [test filters...]  (E's evidence worktree; target dir shared with C's d737 cache, separate crate path)
log="$1"; shift
export PATH="/c/Users/nname/.cargo/bin:$PATH"
export CARGO_TARGET_DIR='C:\consonance-scratch\c-d737-target'
cargo test --manifest-path 'C:/consonance-scratch/e-d739-fresh-review-ev/consonance/src-tauri/Cargo.toml' --bin consonance "$@" > "$log" 2>&1
rc=$?; echo "rc=$rc" >> "$log"; exit $rc
