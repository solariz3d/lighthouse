#!/bin/bash
# quiet.sh: the machine alone; every part has a limit
export CONSONANCE_PUPPETEER=C:/consonance-scratch/.tools/node_modules/puppeteer-core CONSONANCE_WASMOON=C:/consonance-scratch/lua/node_modules/wasmoon NO_COLOR=1; unset FORCE_COLOR
look() { tasklist //FO CSV //NH | grep -qiE '^"(acs|t180-track-builder)\.exe' && { echo "HIS GAME OR HUB IS OPEN: ended"; exit 3; }; return 0; }
D=Z:/consonance/r-d989/dam; O=/z/consonance/r-d989/dam/run; AC=G:/SteamLibrary/steamapps/common/assettocorsa; NEW=C:/consonance-scratch/r-d989b-songs; OLD=C:/consonance-scratch/r-d989-songs
cd /c/consonance-scratch/r-d989-rec || exit 2; date
look; timeout -k 5 900 node consonance/benches/bench.js use frame-times --checkouts $NEW --holds yes --holds-begun-by $OLD --holds-seconds 60,330,0 --window 2560x1440 --clock now --cars-from $AC --out $D/open-page > $O/open.txt 2>&1; rc=$?; echo "$(date +%T) openings rc $rc"
look; timeout -k 5 300 node consonance/benches/bench.js use frame-times --checkouts $NEW --phases flight --window 2560x1440 --clock now --cars-from $AC --flight-speed 60 --flight-path "$(cat /z/consonance/r-d989/join/road.txt)" --out $D/road > $O/road.txt 2>&1; rc=$?; echo "$(date +%T) flight rc $rc"
