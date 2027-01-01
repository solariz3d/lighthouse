#!/bin/bash
# his.sh <car> .. : put down all along the kept lap with its presses, 1 s: lost by how far the nose was out -> his/<car>.txt
[ -f /c/Consonance/data/heavy-run.hold ] && exit 1; cd /z/consonance/b-d1005
for c in "$@"; do nice -n 15 C:/consonance-scratch/b-d1005-target/release/examples/hislap2.exe Z:/consonance/b-d1005/roads_$c.txt Z:/consonance/c-d1002/hislap/tab/2026-12-30_044329_thunderhead_raceway.tab C:/consonance-scratch/lib-s125/his_1230/2026-12-30_044329_thunderhead_raceway.tsv 18.8 119 his/lap_$c.tsv > his/$c.log 2>&1; (cd ../b-d1002/carfile; node lap_look.js Z:/consonance/b-d1005/his/lap_$c.tsv) | tail -n +2 > his/$c.txt; echo "== $c"; cut -c1-130 his/$c.txt; done
