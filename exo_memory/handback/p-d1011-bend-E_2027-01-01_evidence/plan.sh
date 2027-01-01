#!/bin/bash
# plan.sh <folder> <starts> <seed> <ways..>: the plan at row ${ROW:-1785}
O=Z:/consonance/e-d1006; r() { echo "$O/read/e_d906_$1.tsv,$O/car/e_d906_$1/runs/E-1-e_d906_$1/rec"; }
F=$1; n=$2; s=$3; shift 3; mkdir -p $F; python C:/consonance-scratch/e-l420/driver/real/bench_plan.py $F --row ${ROW:-1785} --end 2450 --line Z:/consonance/b-d1002/roads/line/t180_profile_thunderhead_raceway__no_dogbowls.csv --passes $n --seed $s  --brain $O/car/e_d906_lg43a/car/cars/e_d906_lg43a/data/brain.txt "$(r lg43b);$(r lg43a);$(r gr43b)" --brain $O/car/e_d906_jw101a/car/cars/e_d906_jw101a/data/brain.txt "$(r jw101b);$(r jw101a)" --way "$@"
