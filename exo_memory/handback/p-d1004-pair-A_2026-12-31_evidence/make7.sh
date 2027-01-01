#!/bin/bash
# make7.sh <th|sak|cen> <folder> "<name> <dial> <seed> [more]" ... : levels by the tree's own level.js, two at a time, low priority. One set of dials for every track: DARES 0.94, NOSE 10
S=C:/consonance-scratch; F=$S/d-to-l-1230/laptop-car-2-2026-12-30/laptop-car-2/from; Q=$S/d-to-l-1230/laptop-car-2026-12-30/from; T=G:/SteamLibrary/steamapps/common/assettocorsa/content/tracks; B=()
[ -f /c/Consonance/data/heavy-run.hold ] && { echo "a hold stands"; exit 1; }; tasklist | grep -qi '^acs.exe' && { echo "the game is open"; exit 1; }
k=$1; case $k in
 th) A=($T/thunderhead_raceway no_dogbowls); id=thunderhead_raceway__no_dogbowls; D=$S/e-l418-out/drive2/car/cars/e_d418_throw08/data; PIT=C:/consonance-scratch/l416-base/lines/t180_pit_$id.csv;;
 sak) A=($T/sakura_speedway ""); id=sakura_speedway; D=$S/e-l420-out/s80/cars/e_d420_sakura_08/data; PIT=$S/e-l418-out/drive3/car/line/t180_pit_$id.csv;;
 cen) A=($T/centrifuge ""); id=centrifuge; D=$S/e-l420-out/c80/cars/e_d420_centrifuge_08/data; B=(--bound Z:/consonance/c-d999/cw/way.most.csv); PIT=$S/e-l418-out/drive4/car/line/t180_pit_$id.csv;;
 *) echo "no track $k"; exit 1;; esac
W=Z:/consonance/a-d1004/lev/$2/$k; shift 2; mkdir -p $W
one() { set -- $1; local n=$1 dial=$2 seed=$3; shift 3; local O=$W/$n
 [ -d $O/cars ] || nice -n 19 timeout 300 node --max-old-space-size=2800 $S/e-l420/driver/real/levels/level.js "${A[@]}" $O --tree $F/builder --can $F/t180_car.txt --car $F/ohyeah2389_t180_mach6 --name a_d904_${k}_$n --setup $F/his_lap_1230.ini --stab -3 --line $D/t180_profile_$id.csv --up $D/t180_up_$id.csv --table $D/t180_speeds_$id.csv --throw 0.8 "${B[@]}" --dares ${DARES:-0.94} --set THROW=1 --set STOP_NOSE=${NOSE:-10} "$@" --below $dial --seed $seed > $O.txt 2>&1 && cp $PIT $O/line/ || { echo "BAD $k $n"; tail -4 $O.txt; return; }
 echo "$k $n: $(grep -m1 '^below' $O.txt | cut -c1-200) $(grep -m1 '^share 1' $O.txt | cut -c1-90)"; }
for x in "$@"; do one "$x" & while [ $(jobs -rp | wc -l) -ge ${J:-2} ]; do sleep 0.2; done; done; wait
