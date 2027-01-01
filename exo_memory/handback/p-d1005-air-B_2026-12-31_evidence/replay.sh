#!/bin/bash
# replay.sh <road list> <out prefix> [s before the lip] : five real jumps in the practice car, with the presses of the drive
[ -f /c/Consonance/data/heavy-run.hold ] && exit 1; cd /z/consonance/b-d1005; X=C:/consonance-scratch/b-d1005-target/release/examples; B=${3:-0.8}; S=$(grep -vE '^(figures|#)' $1 | grep -n '^sakura' | cut -d: -f1)
for n in lrule1 kmore1 ufar mmore2; do $X/jumpway.exe $1 0 ../e-d1003/drives/e_d903_$n.tsv $B 3.6 > $2_$n.txt 2>&1 & done; $X/jumpway.exe $1 $((S-1)) ../e-d1003/drives/e_d903_ufarsak.tsv $B 2.8 > $2_sak.txt 2>&1 & wait
