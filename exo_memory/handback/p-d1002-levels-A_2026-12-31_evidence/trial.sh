#!/bin/bash
# trial.sh <folder> <name>... : each car once round in lap_trial.js (its own hands and feet, another model than the practice car), three at a time, two parts each
S=C:/consonance-scratch; F=$S/d-to-l-1230/laptop-car-2-2026-12-30/laptop-car-2/from; W=Z:/consonance/a-d1002/levels/$1; shift; s=$(date +%s)
for n in "$@"; do nice -n 10 timeout 100 node $S/a-l420/driver/real/lap_trial.js --car $W/$n/cars/a_d920_$n/data --tree $F/builder --track G:/SteamLibrary/steamapps/common/assettocorsa/content/tracks/thunderhead_raceway --layout no_dogbowls --out $W/$n/trial --parts 2 --land $W/land_$n > $W/$n/trial.txt 2>&1 & while [ $(jobs -r | wc -l) -ge 4 ]; do sleep 0.5; done; done; wait
for n in "$@"; do echo "$n: $(grep -E 'ROUND|rror' $W/$n/trial.txt | cut -c1-230)"; done; echo "$(( $(date +%s)-s )) s"
