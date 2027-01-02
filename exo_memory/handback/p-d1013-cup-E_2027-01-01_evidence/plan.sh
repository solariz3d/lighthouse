#!/bin/bash
# plan.sh <folder> <starts> <seed> <name>=<weights>@<lap>:<settle> ..: starts at row 3,980 before the jump, every way from the same ones in turn, 0.35 of the gas held, to row 7,700 past the Cup Corner. <lap>: a drive on disk that gives what it remembers
set -e; O=Z:/consonance/e-d1006; r() { echo "$O/read/e_d906_$1.tsv,$O/car/e_d906_$1/runs/E-1-e_d906_$1/rec"; }
F=$1; n=$2; s=$3; shift 3; mkdir -p $F; B=(); W=(); k=0; declare -A no; : > $F/brains.txt
for x in "$@"; do w=${x#*=}; l=${w#*@}; w=${w%@*}; st=${l#*+}; l=${l%+*}
 if [ -z "${no[$w]}" ]; then k=$((k+1)); no[$w]=$k; B+=(--brain $w "$(r $l);$(r dr_cd);$(r dr_ca);$(r dr_ce)"); echo "$w" >> $F/brains.txt; [ $k = 1 ] || cp $w $F/brain_$k.txt; fi
 W+=("${x%%=*}:${no[$w]}:0.35:$st"); done
python C:/consonance-scratch/e-l420/driver/real/bench_plan.py $F --row 3980 --more 12 --end 7700 --line Z:/consonance/b-d1002/roads/line/t180_profile_thunderhead_raceway__no_dogbowls.csv --passes $n --seed $s "${B[@]}" --way "${W[@]}"
