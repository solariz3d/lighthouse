#!/bin/bash
# bash air.sh <now|was>: the flight bench on both cars with that code
cd /z/consonance/c-d999; m=$1; R=C:/consonance-scratch/c-d994; if [ $m = was ]; then rm -rf tree_was; mkdir -p tree_was; (cd /c/consonance-scratch/c-d994 && git archive HEAD driver harness) | tar x -C tree_was; R=Z:/consonance/c-d999/tree_was; fi
for k in "t80o thunderhead_raceway__no_dogbowls" "s60 sakura_speedway"; do set -- $k; D=Z:/consonance/e-d998/whole/$1/cars/e_d998_$1/data; node $R/driver/real/air_try.js $D $D/t180_profile_$2.csv $D/t180_up_$2.csv $D/t180_speeds_$2.csv $D/t180_car.txt $([ $1 = s60 ] && echo - || echo C:/consonance-scratch/lib-s125/his_1230) -3 > air_${m}_$1.txt 2>&1 & done; wait
