#!/bin/bash
# laps.sh <weights> <name> ..: whole laps, hotlap spawn, his gears, two laps a drive, a third of the gas held, the brake kept after a jump and, with a third, in a bend until the nose is home; built side by side. Starts nothing
W=$1; shift; O=Z:/consonance/e-d1013/drive
for n in "$@"; do SET="TOP_RPM=5 --set FIRST_NOSE=15 --set GAS_THROUGH=0.35 --set SETTLE=2 --set KEEP_BRAKE=${KB:-0.35}" LAPS=2 bash Z:/consonance/e-d1006/carg.sh $W e_d906_$n thunderhead_raceway__no_dogbowls hotlap-pits C:/consonance-scratch/l416-base/lines/t180_pit_thunderhead_raceway__no_dogbowls.csv > $O/build_$n.txt 2>&1 & done; wait
for n in "$@"; do tail -2 $O/build_$n.txt; grep -hE "SETTLE|KEEP_BRAKE" Z:/consonance/e-d1006/car/e_d906_$n/car/cars/*/data/t180_real.txt; done
