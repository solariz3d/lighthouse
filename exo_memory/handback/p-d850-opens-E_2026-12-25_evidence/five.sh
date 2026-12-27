#!/bin/bash
# five.sh: inside the hold: the tip's second opening traced; then a turn round every car on tip and on base, for a glide that stops
R=C:/consonance-scratch; O=$R/e-d850-out; export CONSONANCE_PUPPETEER=$R/.tools/node_modules/puppeteer-core
bash $O/pair.sh open3 e-d812-whole
tasklist //NH //FO CSV | grep -qiE '"(acs|t180-track-builder|t-180 hub preview)\.exe"' && { echo "STOPPED: his hub or his game is open"; exit 1; }
mkdir -p $O/turn; cd $R/e-d797-seams-rec && node consonance/benches/bench.js use frame-times --seat E --out $O/turn --checkouts $R/e-d809-time,$R/e-d812-whole --phases turn --cars-from G:/SteamLibrary/steamapps/common/assettocorsa --window 2560x1440 --clock 2026-12-21T12:00:00 > $O/turn/run.log 2>&1; echo "turn exit $?"
cut -c1-400 $O/turn/run.log | tail -30; echo "done $(date +%H:%M:%S)"
