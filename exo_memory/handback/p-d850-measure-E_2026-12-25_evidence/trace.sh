#!/bin/bash
# all.sh [checkout]: two openings of the hub after each other, traced: the first in a browser that has kept nothing, the second in the same one at the same address, where it finds its
# shaders and the kept desert. Second by second: the page's thread beside the drawing process. It holds the machine alone, ends itself, and stops when his hub or his game opens.
R=C:/consonance-scratch; O=$R/e-d848-out; cd $O; HUB=${1:-e-d809-time}; L=C:/Users/nname/Desktop/lighthouse/consonance/tools/heavy-run.js; export CONSONANCE_PUPPETEER=$R/.tools/node_modules/puppeteer-core
stop() { echo "STOPPED: $1"; exit 1; }
tasklist //NH //FO CSV | grep -qiE '"(acs|t180-track-builder|t-180 hub preview)\.exe"' && stop "his hub or his game is open"
[ -n "$CONSONANCE_HEAVY_RUN_TOKEN" ] || { node $L --status > .status; [ $(grep -cE 'slot [12]: free' .status) = 2 ] && grep -q 'HOLD: none' .status || { cat .status; stop "something of ours still runs"; }; }
[ -z "$(git -C $R/$HUB status --porcelain)" ] || stop "$HUB is not clean"
N=$HUB-$(date +%H%M); mkdir -p $N; echo "$HUB at $(git -C $R/$HUB rev-parse --short=8 HEAD), into $O/$N"
node $R/e-d797-seams-rec/consonance/benches/bench.js use frame-times --seat E --out $O/$N --checkouts $R/$HUB --trace yes --trace-opening both --trace-seconds 85 --cars-from G:/SteamLibrary/steamapps/common/assettocorsa --window 2560x1440 --clock 2026-12-21T12:00:00 > $N/run.log 2>&1; c=$?
for w in first second; do [ -s $N/$w/trace.txt ] || { tail -5 $N/run.log; stop "the $w opening has no trace (exit $c)"; }; done
cat $N/first/trace.txt $N/second/trace.txt | cut -c1-420; echo "exit $c (1 is usual: one car the bench may not read is counted as a fault)"
[ -f C:/consonance-scratch/e-d850-out/then.sh ] && [ -n "$CONSONANCE_HEAVY_RUN_TOKEN" ] && bash C:/consonance-scratch/e-d850-out/then.sh
