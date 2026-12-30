#!/bin/bash
# the whole of the last pass: the car, then side by side both ways outside the game, the flight, and both drives laid and tried on copies
#   bash final.sh <car name> <drives folder> [table folder]
set -e
S=Z:/consonance/e-d994; W=C:/consonance-scratch/e-d994; T=thunderhead_raceway__no_dogbowls; N=$1; D=$2
bash $S/build.sh $N $3
cd $S; node lay.cjs $N $D
declare -A J
node $W/driver/real/real_lap.js $S/cars/$N --track $T --log $S/$N.whole.log > $S/$N.whole.txt & J[whole-way]=$!
node $W/driver/real/real_lap.js $S/cars/$N --track $T --from 5624 --to 9929 --log $S/$N.rest.log > $S/$N.rest.txt & J[rest]=$!
node $W/driver/real/real_check.js --car $S/cars/$N --track $T > $S/$N.check.txt & J[check]=$!
ROOT=$W SPD=Z:/consonance/c-d994/car CARTXT=Z:/consonance/c-d994/car/t180_car.txt bash Z:/consonance/c-d994/air.sh -3 > $S/$N.air.txt 2>&1 & J[flight]=$!
node restore_try.cjs $S/$D/whole E-56-whole-lap $N > $S/$D.whole.restore.txt 2>&1 & J[copies-whole]=$!
node restore_try.cjs $S/$D/rest E-57-after-the-jump $N > $S/$D.rest.restore.txt 2>&1 & J[copies-rest]=$!
bad=0; for k in "${!J[@]}"; do if wait ${J[$k]}; then echo "$k: exit 0"; else echo "$k: RED"; bad=1; fi; done
grep -hE '^(RED|BAD)' $S/$N.*.txt || true
grep -hE 'lip at|AIR\||JMP\||row 10 to|row 5624|stabilizer' $S/$N.whole.txt $S/$N.rest.txt | cut -c1-260
grep -hE '^ok +at 3(50|60) km' $S/$N.air.txt | cut -c1-200; echo "flight checks ok: $(grep -c '^ *ok' $S/$N.air.txt)"
grep -hE 'in the game|SAME|different after' $S/$D.*.restore.txt | cut -c1-200
find $S/$D/*/work $S/$D/*/runs -mindepth 1; exit $bad
