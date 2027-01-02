#!/bin/bash
# plan.sh <folder> <starts> <seed>: starts at row 3,980 before the jump, C312-end, three ways in turn: as it is; the held gas silent in the hops (1); the brake kept too (2)
O=Z:/consonance/e-d1006; r() { echo "$O/read/e_d906_$1.tsv,$O/car/e_d906_$1/runs/E-1-e_d906_$1/rec"; }
mkdir -p $1; python C:/consonance-scratch/e-l420/driver/real/bench_plan.py $1 --row 3980 --more 12 --end 5900 --line Z:/consonance/b-d1002/roads/line/t180_profile_thunderhead_raceway__no_dogbowls.csv --passes $2 --seed $3 --brain Z:/consonance/e-d1011/drive/versions/C312-end/weights.txt "$(r dr_cd);$(r dr_ca);$(r dr_ce)" --way asis:1:0.35:0 quiet:1:0.35:1 held:1:0.35:2
