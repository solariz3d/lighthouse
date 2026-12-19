#!/usr/bin/env bash
export PATH="$HOME/.cargo/bin:$PATH"
command -v cargo || exit 3
export CARGO_TARGET_DIR=C:/consonance-scratch/o-d738-target
EV=C:/consonance-scratch/p-d738-g2review-ev
mkdir -p $EV/ts4; export CONSONANCE_SCRATCH=$EV/ts4
cd C:/consonance-scratch/p-d738-g2probe/consonance/src-tauri || exit 4
cargo test --bin consonance -- graph::tests > $EV/graph_all.log 2>&1; echo "exit $?" >> $EV/graph_all.log
node $EV/mutate_p.js C:/consonance-scratch/p-d738-g2probe/consonance/src-tauri $EV Q1,Q2 > $EV/mutate_p2.out 2>&1; echo "exit $?" >> $EV/mutate_p2.out
