#!/bin/bash
# presses.sh: what Content's hand-back left unpressed, on the hub's page with made-up answers (no game can start); then his page as a picture. One browser at a time, about a minute each
cd C:/Users/nname/Desktop/lighthouse; Z=Z:/consonance/c-d985; HR="node C:/consonance-scratch/a-d809-shade-rec/consonance/tools/heavy-run.js --run --priority belownormal --on C:/consonance-scratch/one-hidden-hub"
no(){ L=$(tasklist 2>/dev/null); [ -z "$L" ] && return 0; echo "$L" | grep -qiE '^(acs|t180-track-builder)\.exe'; }
no && { echo "HIS IS OPEN: not started"; exit 5; }
UP='until #drive-world[data-placeholder=false]; gone body[data-opening]; click [data-tab=content]; until .ct-row[data-id]'
$HR --cmd "C D985 join: Drive now, pressed" -- node consonance/benches/bench.js use app-page --checkout C:/consonance-scratch/c-d799-roads --page "app/home/index.html?demo=ok" --game Z:/consonance/c-d985/game --cars "typef|corsair" --seat C --out $Z/press1 --steps "$UP; type .ct-find = Another car 1; until .ct-row[data-id=other_car_1]; click .ct-row[data-id=other_car_1]; until .ct-drive; read .ct-drive; shot before; click .ct-drive; wait 1800; shot after; wait 2500; eval document.body.className + ' tab ' + document.querySelector('.tab[aria-selected=true], .tab.on').textContent; shot later" > $Z/press1.log 2>&1; echo "drive now: $?"; tail -12 $Z/press1.log | cut -c1-260
no && { echo "HIS IS OPEN"; exit 5; }
$HR --cmd "C D985 join: a broken track, looked at" -- node consonance/benches/bench.js use app-page --checkout C:/consonance-scratch/c-d799-roads --page "app/home/index.html?demo=ok" --game Z:/consonance/c-d985/game --cars "typef|corsair" --seat C --out $Z/press2 --steps "$UP; click .ct-parts [data-part=tracks]; until .ct-row[data-id=t180b_first_lap]; type .ct-find = bare; until .ct-row[data-id=bare]; click .ct-row[data-id=bare]; wait 700; shot broken" > $Z/press2.log 2>&1; echo "tracks: $?"; tail -12 $Z/press2.log | cut -c1-260
no && { echo "HIS IS OPEN"; exit 5; }
