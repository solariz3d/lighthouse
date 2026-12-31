#!/bin/bash
# cars.sh <folder> "<name> <below> <seed>" ... : cars for Thunderhead, a level each, side by side; then each alone in the practice car, 12 starts, one thread each
S=C:/consonance-scratch; F=$S/d-to-l-1230/laptop-car-2-2026-12-30/laptop-car-2/from; id=thunderhead_raceway__no_dogbowls; D=$S/e-l418-out/drive2/car/cars/e_d418_throw08/data
W=Z:/consonance/a-d1002/levels/$1; mkdir -p $W; shift; s=$(date +%s)
one(){ O=$W/$1; [ -e $O/ask.txt ] || nice -n 10 timeout 200 node --max-old-space-size=2800 Z:/consonance/a-d1002/levels/lv.js G:/SteamLibrary/steamapps/common/assettocorsa/content/tracks/thunderhead_raceway no_dogbowls $O --tree $F/builder --can $F/t180_car.txt --car $F/ohyeah2389_t180_mach6 --name a_d920_$1 --setup $F/his_lap_1230.ini --stab -3 --line $D/t180_profile_$id.csv --up $D/t180_up_$id.csv --table $D/t180_speeds_$id.csv --throw 0.8 --set THROW=1 --below $2 --seed $3 > $O.txt 2>&1 || return
 (echo "figures|Z:/consonance/a-d1002/figures_tyres.txt"; grep "^$id|" ../roads_all_tyres.txt | awk -F'|' -v OFS='|' -v d=$O/cars/a_d920_$1/data '{$4=d}1') > $O/ask.txt
 nice -n 10 timeout 60 Z:/consonance/a-d1002/judge/target/release/ask.exe $O/ask.txt alone 12 --springs 1 --threads 1 > $O/alone.txt 2>&1; }
for x in "$@"; do set -- $x; LV=$4 one $1 $2 $3 & while [ $(jobs -r | wc -l) -ge ${J:-4} ]; do sleep 1; done; done; wait
for x in "$@"; do :; done; for f in $W/*.txt; do n=$(basename $f .txt); echo "== $n"; grep -vE "^(built|jumps|grip|walls|thrown)|places where" $f | cut -c1-330 | head -5; grep -E "whole|near" $W/$n/alone.txt | cut -c1-110; done; echo "$(( $(date +%s)-s )) s"
