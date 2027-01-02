#!/bin/bash
# laps.sh <weights> <name> ..: whole laps, hotlap spawn, his gears, two laps a drive, a third of the gas held, the brake kept; built side by side. Starts nothing
W=$1; shift; for n in "$@"; do SET="TOP_RPM=5 --set FIRST_NOSE=15 --set GAS_THROUGH=0.35 --set SETTLE=2" LAPS=2 bash Z:/consonance/e-d1006/carg.sh $W e_d906_$n thunderhead_raceway__no_dogbowls hotlap-pits C:/consonance-scratch/l416-base/lines/t180_pit_thunderhead_raceway__no_dogbowls.csv > Z:/consonance/e-d1012/drive/build_$n.txt 2>&1 & done; wait
for n in "$@"; do tail -2 Z:/consonance/e-d1012/drive/build_$n.txt; grep -h SETTLE Z:/consonance/e-d1006/car/e_d906_$n/car/cars/*/data/t180_real.txt; done
