#!/bin/bash
# run23.sh sheet|solar : one run inside the hold, about 5 minutes each. It ends when his hub or his game opens.
R=C:/consonance-scratch; O=$R/e-d850-out; cd $O; B=$R/e-d797-seams-rec/consonance/benches/world/frame-times; HUB=$R/e-d812-whole; export CONSONANCE_PUPPETEER=$R/.tools/node_modules/puppeteer-core
stop() { echo "STOPPED: $1"; exit 1; }
[ -n "$CONSONANCE_HEAVY_RUN_TOKEN" ] || stop "no hold"; tasklist //NH //FO CSV | grep -qiE '"(acs|t180-track-builder|t-180 hub preview)\.exe"' && stop "his hub or his game is open"
[ "$(git -C $HUB rev-parse --short=8 HEAD)" = 410c39f4 ] && [ -z "$(git -C $HUB status --porcelain)" ] || stop "the checkout is not clean on 410c39f4"
case $1 in
 sheet) more=(--places hub --list yes --tries in/sheet-tries.json --served "/world/world.js::const scenePass = pass(=>const scenePass = window.__scenePass = pass(");;
 solar) more=(--places hub --eyes "tower-shot: -1410,-3215,120 to -562,-1391,40" --tries $R/e-d838-out/time2/solar.json);;
 samples4a|samples1|samples4b) n=4; [ $1 = samples1 ] && n=0; more=(--places hub --bare yes --tries in/samples-tries.json --served "/world/world.js::samples: theme.samples || 0=>samples: $n");;
 *) stop "which run?";; esac
T=; case $1 in sheet|solar) rm -f threads-$1.txt; powershell -NoProfile -NonInteractive -ExecutionPolicy Bypass -File threads.ps1 -Times 7 -Every 30 -Out $O/threads-$1.txt & T=$!;; esac
node $B/tour.js --hub $HUB --out $O --name $1 --lines none --cars-from G:/SteamLibrary/steamapps/common/assettocorsa "${more[@]}" > $1.log 2>&1; c=$?; [ -n "$T" ] && wait $T; echo "$1 exit $c, $(date +%H:%M:%S)"; cut -c1-330 $1.log | grep -E "try|shown|median|FAULT|drawing" 
