#!/usr/bin/env bash
export PATH="$HOME/.cargo/bin:$PATH"
command -v cargo || exit 3
export CARGO_TARGET_DIR=C:/consonance-scratch/o-d738-target
cd C:/consonance-scratch/p-d738-g2probe/consonance/src-tauri || exit 4
cargo test --bin consonance -- graph::tests::p_ > C:/consonance-scratch/p-d738-g2review-ev/probes.log 2>&1
echo "exit $?" >> C:/consonance-scratch/p-d738-g2review-ev/probes.log
