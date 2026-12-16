#!/bin/bash
# usage: cargo.sh <log-name>  — runs the digest tests (new + existing) in the P-d732 worktree
export PATH="$HOME/.cargo/bin:$PATH"
command -v cargo || exit 3
export CARGO_TARGET_DIR='C:\consonance-scratch\P-d732-target'
cd /c/consonance-scratch/P-d732 || exit 4
cargo test --manifest-path consonance/src-tauri/Cargo.toml --bin consonance -- digest_committed_tests digest_at_ring_tests > "/c/consonance-scratch/P-d732-run/$1.log" 2>&1
rc=$?
echo "cargo rc=$rc" >> "/c/consonance-scratch/P-d732-run/$1.log"
exit $rc
