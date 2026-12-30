#!/usr/bin/env bash
# the look in ten minutes: ours with lamps and rock, then today's map if it can be closed in time. Everything is over by 23:12.
O=Z:/consonance/a-d990; H=C:/consonance-scratch/a-d988-rec/exo_memory/handback/p-d990-paint-A_2026-12-29_evidence/front.ps1; END=$(date -d "23:11" +%s)
[ -f /c/Consonance/data/heavy-run.hold ] && { echo "a hold is up"; exit 3; }
tasklist //FI "IMAGENAME eq acs.exe" //NH | grep -qi acs.exe && { echo "his game is open"; exit 3; }
[ -e $O/ten_over ] || [ -e $O/STOP_TEN ] && { echo "it was run already"; exit 3; }
node -e "
const fs=require('fs'),o='$O/second/',all=JSON.parse(fs.readFileSync(o+'stops.json')),of=n=>all.find(s=>s.name===n);
const w=(name,track,names)=>{fs.writeFileSync(o+name+'_stops.json',JSON.stringify(names.map(of),null,1));fs.writeFileSync(o+name+'_list.json',JSON.stringify({parts:[{name,track,stops:name+'_stops.json',hour:12,date:'2026-12-21',settle:4,watch:3,'load-limit':60,'tour-limit':170,title:name}]},null,1));};
const five=['seat','hub','nuclear','canyon-a','far-off'];w('rock','G:/t180-land-trial/t180b_new_rock',[...five,'rim-drive','nuclear-low','hub-night']);w('today','G:/t180-land-trial/t180b_land_a',five);" || exit 1
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "$H" -Until $O/ten_over -Log $O/ten_front.txt -Minutes 11 & F=$!
( while [ $(date +%s) -lt $END ] && [ ! -e $O/ten_over ]; do sleep 1; done; [ -e $O/ten_over ] || touch $O/STOP_TEN ) &
cd C:/consonance-scratch/e-d988-rec || exit 1
one() { local left=$(( (END - $(date +%s)) / 60 )); echo "== $1 at $(date +%T), $left minutes left"; [ $left -ge 2 ] || { echo "no time for $1"; return 0; }
  node consonance/tools/heavy-run.js --run --exclusive --timing --cmd "A D990 paint: $1 in his game, $left min at most" -- node --no-warnings consonance/benches/bench.js use world/in-assetto --list $O/second/$1_list.json --visit-limit $left --open yes --tries 1 --least-free 3 --stop-file $O/STOP_TEN --out $O/ten_$1; echo "$1 ended with $? at $(date +%T)"; }
one rock; one today
touch $O/ten_over; wait $F; tasklist //FI "IMAGENAME eq acs.exe" //NH | head -2
