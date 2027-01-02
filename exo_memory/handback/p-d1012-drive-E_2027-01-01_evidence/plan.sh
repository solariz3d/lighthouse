#!/bin/bash
# plan.sh <folder> <starts> <seed> <name>=<weights>@<lap> ..: starts at row 3,980 before the jump, every driver from the same ones in turn, 0.35 of the gas held, the brake kept. <lap>: a drive on disk (e_d906_<lap>) that gives what it remembers
set -e; O=Z:/consonance/e-d1006; r() { echo "$O/read/e_d906_$1.tsv,$O/car/e_d906_$1/runs/E-1-e_d906_$1/rec"; }
F=$1; n=$2; s=$3; shift 3; mkdir -p $F; B=(); W=(); k=0; : > $F/brains.txt
for x in "$@"; do k=$((k+1)); w=${x#*=}; l=${w#*@}; w=${w%@*}; B+=(--brain $w "$(r $l);$(r dr_cd);$(r dr_ca);$(r dr_ce)"); W+=("${x%%=*}:$k:0.35:2"); echo "$w" >> $F/brains.txt; [ $k = 1 ] || cp $w $F/brain_$k.txt; done
python C:/consonance-scratch/e-l420/driver/real/bench_plan.py $F --row 3980 --more 12 --end 5900 --line Z:/consonance/b-d1002/roads/line/t180_profile_thunderhead_raceway__no_dogbowls.csv --passes $n --seed $s "${B[@]}" --way "${W[@]}"
