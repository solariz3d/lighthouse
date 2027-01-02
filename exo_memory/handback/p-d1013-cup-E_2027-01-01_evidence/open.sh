#!/bin/bash
# open.sh <plan folder> <name>: one opening, then its events, passes and decisions
test ! -e /c/Consonance/data/heavy-run.hold || { echo HOLD; exit 1; }
ls C:/consonance-scratch/one-hidden-hub | grep -v README && { echo "a hidden hub is open"; exit 1; }
R=Z:/consonance/e-d1006/car/$2/runs/E-1-$2; L=Z:/consonance/b-d1002/roads/line/t180_profile_thunderhead_raceway__no_dogbowls.csv
bash Z:/consonance/e-d1006/car/$2/go.sh > $1/go.txt 2>&1; tail -2 $1/go.txt | cut -c1-300; tasklist | grep -i '^acs'; date +%T
grep -hE '^E' $R/rec/rec_*.tsv | awk -F'\t' '$4~/pass_spins|failed|not_taken|refused/||$4=="end"{print $2,$4,$NF}' | head -30
python C:/consonance-scratch/e-l420/driver/real/bench_read.py $R/rec --line $L --from 4050 --to 7700 --at 5180,5390,5540,6500,7300,7355,7450,7580 --forces $1/forces.tsv > $1/read.txt 2>&1 & 
node C:/consonance-scratch/e-l420/driver/brain/seat/seat_read.js $R/custom_shaders_patch.log $1/seat.tsv > $1/seat.txt 2>&1 & wait; cat $1/read.txt; tail -3 $1/seat.txt | cut -c1-300
grep -aE "STOPPED|error|BRAIN\|(blind|full)" $R/custom_shaders_patch.log | head -5; echo "his folders: $(grep -c -- '-> SAME' $R/run.out) of 2 the same"
