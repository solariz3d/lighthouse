#!/bin/bash
# open.sh <plan folder> <name>: one opening, then its events and passes beside the whole laps
test ! -e /c/Consonance/data/heavy-run.hold || { echo HOLD; exit 1; }
ls C:/consonance-scratch/one-hidden-hub | grep -v README && { echo "a hidden hub is open"; exit 1; }
B=Z:/consonance/e-d1011/bend; R=Z:/consonance/e-d1006/car/$2/runs/E-1-$2; L=Z:/consonance/b-d1002/roads/line/t180_profile_thunderhead_raceway__no_dogbowls.csv
bash Z:/consonance/e-d1006/car/$2/go.sh > $1/go.txt 2>&1; tail -2 $1/go.txt | cut -c1-300; tasklist | grep -i '^acs'
grep -hE '^E' $R/rec/rec_*.tsv | awk -F'\t' '$4~/pass_spins|failed|not_taken|refused/||$4=="end"{print $2,$4,$NF}' | head -30
python C:/consonance-scratch/e-l420/driver/real/bench_read.py $R/rec --line $L --from 1780 --to 2460 --at 1800,1900,1980,2000,2040,2080,2120 --forces $1/forces.tsv > $1/read.txt 2>&1; cat $1/read.txt
grep -aE "STOPPED|error|BRAIN\|(blind|full)" $R/custom_shaders_patch.log | head -5; echo "his folders: $(grep -c -- '-> SAME' $R/run.out) of 2 the same"
