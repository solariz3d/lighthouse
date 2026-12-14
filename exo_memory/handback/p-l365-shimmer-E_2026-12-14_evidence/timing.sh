#!/bin/bash
# L365 E: the GPU row, before (f20467359) then after (the branch), in one exclusive TIMING hold; waits for his hub and AC to be closed
cd C:/consonance-scratch/e-l365-bench
up() { tasklist //NH | grep -qiE '^(t180-track-builder|acs)\.exe'; }
w=0; while up; do sleep 30; w=$((w+30)); [ $w -ge 10800 ] && { echo "GAVE UP: his hub or AC open for 3 h"; exit 4; }; done; echo "clear $(date -u +%H:%M:%SZ)"
node C:/Consonance/lighthouse/consonance/tools/heavy-run.js --run --exclusive --timing --cmd "E L365 shimmer: GPU timing row, before and after (headless, 2 pages)" -- bash -c '
  APP_ROOT=C:/consonance-scratch/e-l365-bench/before OUT=C:/consonance-scratch/e-l365-bench/out/time_before MODE=time ROUNDS=4 BLOCK=2 node shim.cjs
  APP_ROOT=C:/consonance-scratch/e-l365 OUT=C:/consonance-scratch/e-l365-bench/out/time_after MODE=time ROUNDS=4 BLOCK=2 node shim.cjs'
echo "done $(date -u +%H:%M:%SZ)"
