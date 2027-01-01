#!/bin/bash
# judge.sh <threads> <version>..: Thunderhead 2 x 96 cars, Centrifuge and Sakura 48 each, in k_1w with his gears
cd Z:/consonance/e-d1008; T=$1; shift; export LINE_FILE=his_line.txt MASS=872
L=Z:/consonance/a-d1006/practise/roads_k_1w_hisbox.txt; PG=C:/consonance-scratch/e-l420/driver/brain/page/page.txt
for v in "$@"; do n=$(basename $v); 
 target/release/judge.exe $L $PG $v --starts starts_th.txt --cars 96 --threads $T --seed 91000 --spread 0.35 > out/j_th_$n.txt 2>&1
 target/release/judge.exe $L $PG $v --starts starts_other.txt --cars 48 --threads $T --seed 91000 --spread 0.35 > out/j_ot_$n.txt 2>&1
 grep -hE "^(OUT|stopped)|panic" out/j_th_$n.txt out/j_ot_$n.txt; done
