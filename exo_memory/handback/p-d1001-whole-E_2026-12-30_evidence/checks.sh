#!/bin/bash
# the checks of one car outside the game:  bash checks.sh <short> : real_lap, real_check, air_try, side by side
cd /z/consonance/e-d1001/whole; W=${W:-C:/consonance-scratch/e-d994}/driver/real; N=$1; C=$N/cars/e_d999j_$N; H=-
case $N in t*) I=thunderhead_raceway__no_dogbowls H=C:/consonance-scratch/lib-s125/his_1230;; c*) I=centrifuge;; s*) I=sakura_speedway;; esac
L=$N/line; F="$L/t180_profile_$I.csv $L/t180_up_$I.csv $L/t180_speeds_$I.csv"
node $W/real_lap.js $C --track $I --log $N/lap.log > $N/lap.txt 2>&1 & a=$!; node $W/real_check.js --car $C --track $I > $N/check.txt 2>&1 & b=$!
if [ $I != centrifuge ]; then node $W/air_try.js $C/data $F $C/data/t180_car.txt $H -3 > $N/air.txt 2>&1 & c=$!; fi
wait $a; ra=$?; wait $b; rb=$?; [ -n "$c" ] && { wait $c; rc=$?; }
echo "$N real_lap $ra red $(grep -ciE '\bred\b' $N/lap.txt) | real_check $rb ok $(grep -c '^ *ok' $N/check.txt) | air ${rc:-none} $(tail -1 $N/air.txt 2>/dev/null | cut -c1-120)"
