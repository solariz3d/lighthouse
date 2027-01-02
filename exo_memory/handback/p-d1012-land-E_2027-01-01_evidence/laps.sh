#!/bin/bash
# laps.sh <settle> <name> ..: whole laps of C312-end, hotlap spawn, his gears, two laps a drive; all built side by side. Starts nothing
S=$1; shift; for n in "$@"; do SET="TOP_RPM=5 --set FIRST_NOSE=15 --set GAS_THROUGH=0.35 --set SETTLE=$S" LAPS=2 bash Z:/consonance/e-d1006/carg.sh Z:/consonance/e-d1011/drive/versions/C312-end/weights.txt e_d906_$n thunderhead_raceway__no_dogbowls hotlap-pits C:/consonance-scratch/l416-base/lines/t180_pit_thunderhead_raceway__no_dogbowls.csv > Z:/consonance/e-d1012/land/build_$n.txt 2>&1 & done; wait
for n in "$@"; do tail -2 Z:/consonance/e-d1012/land/build_$n.txt; grep -h SETTLE Z:/consonance/e-d1006/car/e_d906_$n/car/cars/*/data/t180_real.txt; done
