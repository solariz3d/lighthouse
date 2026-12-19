#!/usr/bin/env bash
export PATH="$HOME/.cargo/bin:$PATH"
command -v cargo || exit 3
export CARGO_TARGET_DIR=C:/consonance-scratch/o-d738-target
EV=C:/consonance-scratch/p-d738-g2review-ev
cd C:/consonance-scratch/p-d738-g2probe/consonance/src-tauri || exit 4
cargo test --bin consonance -- graph::tests::p_ > $EV/probes2.log 2>&1; echo "exit $?" >> $EV/probes2.log
mkdir -p $EV/ts; export CONSONANCE_SCRATCH=$EV/ts
for i in 1 2 3; do cargo test --bin consonance -- mcp:: > $EV/mcp_par$i.log 2>&1; echo "exit $?" >> $EV/mcp_par$i.log; done
cargo test --bin consonance -- mcp:: --test-threads=32 > $EV/mcp_t32.log 2>&1; echo "exit $?" >> $EV/mcp_t32.log
ls $EV/ts | grep -c mcp-board-room > $EV/leftover_rooms.txt
