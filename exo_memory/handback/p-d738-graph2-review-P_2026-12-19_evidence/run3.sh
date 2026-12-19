#!/usr/bin/env bash
export PATH="$HOME/.cargo/bin:$PATH"
command -v cargo || exit 3
export CARGO_TARGET_DIR=C:/consonance-scratch/o-d738-target
EV=C:/consonance-scratch/p-d738-g2review-ev
mkdir -p $EV/ts3; export CONSONANCE_SCRATCH=$EV/ts3
node $EV/mutate_p.js C:/consonance-scratch/p-d738-g2probe/consonance/src-tauri $EV > $EV/mutate_p.out 2>&1
echo "exit $?" >> $EV/mutate_p.out
git -C C:/consonance-scratch/p-d738-g2probe diff --stat >> $EV/mutate_p.out
